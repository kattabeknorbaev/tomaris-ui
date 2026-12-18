import type { Message } from "../types/index.ts";

type Turn = { role: string; content: string };
type Backend = "retrieval" | "model" | "unknown";
const headers = { "Content-Type": "text/event-stream", "Cache-Control": "no-store", "X-Accel-Buffering": "no" };
const warning = 'data: {"rag_backend":"missing"}\n\n';

async function backend(url: string, signal: AbortSignal): Promise<Backend> {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.any([signal, AbortSignal.timeout(4000)]), cache: "no-store",
    });
    if (!response.ok) return "unknown";
    const text = await response.text();
    // Plain vLLM returns an empty 200. A failed health probe must not
    // silently switch the retrieval service to a different protocol.
    if (!text.trim() || text.trim() === "{}") return "model";
    return typeof JSON.parse(text)?.articles === "number" ? "retrieval" : "unknown";
  } catch {
    return "unknown";
  }
}

export async function requestAnswer(
  url: (path: string) => string, model: string, messages: Turn[], signal: AbortSignal,
): Promise<Response> {
  const kind = await backend(url("/health"), signal);
  const direct = kind === "model";
  const upstream = await fetch(url("/v1/chat/completions"), {
    method: "POST", cache: "no-store", signal,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model, messages, stream: !direct,
      ...(direct && { chat_template_kwargs: { enable_thinking: false }, temperature: 0, max_tokens: 900 }),
    }),
  });
  if (!upstream.ok || !upstream.body) {
    const detail = await upstream.json().catch(() => null);
    const tooLong = upstream.status === 413 || (upstream.status === 400 &&
      /context length|input_tokens|context_length_exceeded/i.test(JSON.stringify(detail?.error)));
    return Response.json({ error: tooLong ? "context_length" : "upstream" }, { status: tooLong ? 413 : 502 });
  }
  if (direct) {
    // Qwen can return reasoning-only chunks even when thinking is off.
    // Adapt a complete, validated answer to the existing browser protocol.
    const choice = (await upstream.json())?.choices?.[0];
    const content = choice?.message?.content;
    if (choice?.finish_reason !== "stop" || typeof content !== "string" ||
        !content.trim() || /<\/?think\b/i.test(content)) {
      return Response.json({ error: "incomplete" }, { status: 502 });
    }
    const event = { choices: [{ delta: { content }, finish_reason: "stop" }] };
    return new Response(warning + "data: " + JSON.stringify(event) + "\n\ndata: [DONE]\n\n", { headers });
  }
  const body = kind === "retrieval" ? upstream.body : upstream.body.pipeThrough(
    new TransformStream<Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>>({
      start(controller) { controller.enqueue(new TextEncoder().encode(warning)); },
    })
  );
  return new Response(body, { headers });
}

export async function readAnswer(res: Response, update: (patch: Partial<Message>) => void) {
  const reader = res.body?.getReader();
  if (!reader) throw new Error("Missing stream");
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let buffer = "";
  let content = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      buffer += decoder.decode(value, { stream: !done });
      const lines = buffer.split("\n");
      buffer = done ? "" : lines.pop()!;
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trim();
        if (data === "[DONE]") {
          if (!content.trim()) throw new Error("No visible answer");
          return;
        }
        const frame = JSON.parse(data);
        if (frame.error) throw new Error(frame.error.type === "context_length_exceeded" ? "context_length" : "upstream");
        const choice = frame.choices?.[0];
        if (choice?.finish_reason && choice.finish_reason !== "stop") throw new Error("Incomplete reply");
        if (frame.rag_backend === "missing") update({ ragBackendMissing: true });
        if (Array.isArray(frame.citations)) update({ citations: frame.citations });
        if (typeof frame.retrieval_mode === "string") update({ retrievalMode: frame.retrieval_mode });
        // Never substitute, display or persist private reasoning fields.
        const token = choice?.delta?.content;
        if (token != null && typeof token !== "string") throw new Error("Invalid token");
        if (token) {
          content += token;
          if (/<\/?think\b/i.test(content)) throw new Error("Invalid answer");
          update({ content });
        }
      }
      if (done) throw new Error("Interrupted stream");
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
