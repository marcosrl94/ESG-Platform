/**
 * Extract text from uploaded documents (PDF, TXT) for RAG context.
 * Uses pdfjs-dist (Mozilla PDF.js) for PDF parsing in the browser.
 */

let pdfJsInit = false;

async function ensurePdfJsWorker() {
  if (pdfJsInit) return;
  const pdfjsLib = await import("pdfjs-dist");
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${"5.4.624"}/build/pdf.worker.min.mjs`;
  pdfJsInit = true;
}

/**
 * Extract text from a PDF file. Returns concatenated text from all pages.
 */
export async function extractTextFromPdf(file: File): Promise<string> {
  await ensurePdfJsWorker();
  const { getDocument } = await import("pdfjs-dist");
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await getDocument({ data: arrayBuffer }).promise;
  const numPages = pdf.numPages;
  const textChunks: string[] = [];

  for (let i = 1; i <= numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ");
    textChunks.push(pageText);
  }

  return textChunks.join("\n\n").trim();
}

/**
 * Extract text from a plain text file.
 */
export async function extractTextFromTxt(file: File): Promise<string> {
  return file.text();
}

const SUPPORTED_PDF_TYPES = ["application/pdf"];
const SUPPORTED_TXT_TYPES = ["text/plain"];

/**
 * Extract text from a file. Supports PDF and TXT.
 * Throws if file type is not supported.
 */
export async function extractTextFromFile(file: File): Promise<string> {
  if (SUPPORTED_PDF_TYPES.includes(file.type)) {
    return extractTextFromPdf(file);
  }
  if (SUPPORTED_TXT_TYPES.includes(file.type) || file.name.endsWith(".txt")) {
    return extractTextFromTxt(file);
  }
  throw new Error(`Unsupported file type: ${file.type}. Use PDF or TXT.`);
}

/**
 * Extract text from multiple files and concatenate with section headers.
 */
export async function extractTextFromFiles(files: File[]): Promise<string> {
  const results: string[] = [];

  for (const file of files) {
    try {
      const text = await extractTextFromFile(file);
      if (text.trim()) {
        results.push(`--- Document: ${file.name} ---\n${text}`);
      }
    } catch (e) {
      console.warn(`Failed to extract text from ${file.name}:`, e);
      results.push(`--- Document: ${file.name} (extraction failed) ---\n[Could not extract text]`);
    }
  }

  return results.join("\n\n");
}
