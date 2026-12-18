import assert from "node:assert/strict";
import { test } from "node:test";
import { readAnswer, requestAnswer } from "./chat-transport.ts";
import { extractFileText, joinFiles } from "./file-extract.ts";

const token = 'data:{"choices":[{"delta":{"content":"Oʻzbekcha"}}]}\r\n\r\n';
const done = "data: [DONE]\n\n";
const question = [{ role: "user", content: "Salom" }];
const url = (path: string) => "http://localhost" + path;

test("raw vLLM uses visible content only and still ends with an SSE marker", async (t) => {
  t.mock.method(globalThis, "fetch", async (path: string, init: RequestInit) => {
    if (path.endsWith("/health")) return new Response("");
    const body = JSON.parse(String(init.body));
    assert.equal(body.stream, false);
    assert.equal(body.chat_template_kwargs.enable_thinking, false);
    return Response.json({ choices: [{ message: { content: "Salom", reasoning: "private" }, finish_reason: "stop" }] });
  });
  const res = await requestAnswer(url, "tomaris", question, new AbortController().signal);
  assert.doesNotMatch(await res.clone().text(), /private/);
  const state = {};
  await readAnswer(res, (patch) => Object.assign(state, patch));
  assert.deepEqual(state, { content: "Salom", ragBackendMissing: true });
});

test("retrieval preserves split UTF8, citations and heartbeats without exposing reasoning", async (t) => {
  const input = ': keep-alive\n\ndata: {"choices":[{"delta":{"reasoning_content":"private"}}]}\n\n' + token +
    'data: {"citations":[{"article":"2.1"}],"retrieval_mode":"semantic"}\n\n' + done;
  t.mock.method(globalThis, "fetch", async (path: string, init: RequestInit) => {
    if (path.endsWith("/health")) return Response.json({ articles: 10 });
    assert.equal(JSON.parse(String(init.body)).stream, true);
    return new Response(new ReadableStream({
      start(controller) {
        for (const b of new TextEncoder().encode(input)) controller.enqueue(Uint8Array.of(b));
        controller.close();
      },
    }));
  });
  const state = {};
  const res = await requestAnswer(url, "tomaris", question, new AbortController().signal);
  await readAnswer(res, (patch) => Object.assign(state, patch));
  assert.deepEqual(state, { content: "Oʻzbekcha", citations: [{ article: "2.1" }], retrievalMode: "semantic" });
});

test("unknown health still streams with a warning and forwards cancellation", async (t) => {
  let stopped = false;
  t.mock.method(globalThis, "fetch", async (path: string) => path.endsWith("/health")
    ? new Response(null, { status: 404 })
    : new Response(new ReadableStream({ cancel() { stopped = true; } })));
  const res = await requestAnswer(url, "tomaris", question, new AbortController().signal);
  const reader = res.body!.getReader();
  assert.match(new TextDecoder().decode((await reader.read()).value), /rag_backend/);
  await reader.cancel();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(stopped, true);
});

test("rejects broken and truncated streams even after partial text", async () => {
  for (const event of [token, done, token + 'data: {bad}\n' + done,
      token + 'data: {"error":{}}\n' + done,
      token + 'data: {"choices":[{"finish_reason":"length"}]}\n' + done,
      'data: {"choices":[{"delta":{"reasoning":"not an answer"}}]}\n' + done]) {
    await assert.rejects(readAnswer(new Response(event), () => {}));
  }
});

test("direct requests reject missing, truncated and reasoning-only answers", async (t) => {
  for (const [content, finish_reason] of [["", "stop"], ["<think>secret", "stop"], ["cut", "length"]]) {
    const stub = t.mock.method(globalThis, "fetch", async (path: string) => path.endsWith("/health")
      ? new Response("")
      : Response.json({ choices: [{ finish_reason, message: { content, reasoning: "private" } }] }));
    const res = await requestAnswer(url, "tomaris", question, new AbortController().signal);
    assert.equal(res.status, 502);
    stub.mock.restore();
  }
});

test("oversized files and combined inputs cannot silently lose the last clause", async () => {
  await assert.rejects(extractFileText(new File(["x".repeat(12000) + "last"], "a.txt")), /file-too-long/);
  const file = { name: "a.txt", text: "x".repeat(12000) };
  assert.equal(joinFiles([file, file, { name: "last.txt", text: "last" }]), null);
  assert.match(joinFiles([file, { name: "last.txt", text: "last" }])!, /last$/);
});

test("context limits are actionable in direct and streaming modes", async (t) => {
  t.mock.method(globalThis, "fetch", async (path: string) => path.endsWith("/health")
    ? new Response("")
    : Response.json({ error: { message: "Maximum context length exceeded" } }, { status: 400 }));
  const res = await requestAnswer(url, "tomaris", question, new AbortController().signal);
  assert.equal(res.status, 413);
  const err = 'data: {"error":{"type":"context_length_exceeded"}}\n\n';
  await assert.rejects(readAnswer(new Response(err + done), () => {}), /context_length/);
});

test("source excerpts survive a final citation event", async () => {
  const citations = [{ code: "document", article: "4.5", excerpt: "Отчёт готов." }];
  const state = {};
  await readAnswer(new Response(token + "data: " + JSON.stringify({ citations }) + "\n\n" + done),
    (patch) => Object.assign(state, patch));
  assert.deepEqual(state, { content: "Oʻzbekcha", citations });
});
