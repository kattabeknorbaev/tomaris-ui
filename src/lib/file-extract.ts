/**
 * Client-side file text extraction — what makes attachments real.
 * The extracted text is sent to the model alongside the user's message, so
 * Tomaris genuinely reads the file instead of just showing a filename chip.
 *
 * Supported today (text-only model on the backend):
 *   - plain text family: .txt .md .csv .json code files, etc.
 *   - PDF (digital, text-based) via pdf.js
 *   - images (photos/scans of documents) via OCR (tesseract.js). This is
 *     document intelligence, not vision: it reads printed text, not scenes.
 */

// Character limits are a client guard. The backend checks the token budget.
export const MAX_CHARS_PER_FILE = 12_000;
export const MAX_CHARS_TOTAL = 24_000;

const TEXT_EXTENSIONS = new Set([
  "txt", "md", "markdown", "csv", "tsv", "json", "jsonl", "xml", "yaml", "yml",
  "html", "css", "js", "jsx", "ts", "tsx", "py", "java", "c", "h", "cpp", "cs",
  "go", "rs", "rb", "php", "sql", "sh", "bat", "ini", "toml", "cfg", "log",
]);

export function fileKind(file: File): "text" | "pdf" | "image" | "unsupported" {
  if (file.type.startsWith("image/")) return "image";
  if (file.type === "application/pdf") return "pdf";
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "pdf") return "pdf";
  if (file.type.startsWith("text/") || TEXT_EXTENSIONS.has(ext)) return "text";
  return "unsupported";
}

async function extractPdf(file: File): Promise<string> {
  // Loaded on demand so pdf.js (heavy) never touches the initial bundle.
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url
  ).toString();

  const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  let out = "";
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ");
    if (out.length + pageText.length > MAX_CHARS_PER_FILE) throw new Error("file-too-long");
    out += pageText + "\n";
  }
  return out;
}

// OCR a document photo/scan. Languages cover Uzbek (Latin + Cyrillic),
// Russian, and English — the scripts our market's documents use. tesseract.js
// and its trained-data are loaded on demand (like pdf.js) and cached by the
// browser after the first run, so text-only users never pay the download.
async function extractImageOcr(file: File): Promise<string> {
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker(["uzb", "uzb_cyrl", "rus", "eng"]);
  try {
    const { data } = await worker.recognize(file);
    return data.text ?? "";
  } finally {
    await worker.terminate();
  }
}

/** Extract readable text from a file, rejecting incomplete input. */
export async function extractFileText(file: File): Promise<string> {
  const kind = fileKind(file);
  let text: string;
  if (kind === "pdf") text = await extractPdf(file);
  else if (kind === "text") text = await file.text();
  else if (kind === "image") text = await extractImageOcr(file);
  else throw new Error(`Unsupported file type: ${file.name}`);

  // Strip null bytes (Postgres text rejects them) and normalize NBSP to space.
  text = text.replace(/\u0000/g, "").replace(/\u00a0/g, " ").trim();
  // An image that yielded nothing is a distinct, honest outcome — not a failure.
  if (kind === "image" && !text) throw new Error("no-text");
  if (text.length > MAX_CHARS_PER_FILE) {
    throw new Error("file-too-long");
  }
  return text;
}

export function joinFiles(files: { name: string; text: string | null }[]) {
  const text = files.map((file) => `--- ${file.name} ---\n${file.text ?? ""}`).join("\n\n");
  return text.length > MAX_CHARS_TOTAL ? null : text;
}
