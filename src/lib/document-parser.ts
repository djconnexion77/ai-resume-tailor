import path from "node:path";

import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";

export async function parseResumeFile(file: File): Promise<string> {
  const extension = path.extname(file.name).toLowerCase();
  const buffer = Buffer.from(await file.arrayBuffer());

  if (extension === ".txt" || extension === ".md") {
    return buffer.toString("utf8");
  }

  if (extension === ".pdf") {
    const parser = new PDFParse({ data: new Uint8Array(buffer) });

    try {
      const parsed = await parser.getText();
      return parsed.text;
    } finally {
      await parser.destroy();
    }
  }

  if (extension === ".docx") {
    const parsed = await mammoth.extractRawText({ buffer });
    return parsed.value;
  }

  if (file.type.startsWith("text/")) {
    return buffer.toString("utf8");
  }

  throw new Error("Unsupported file format. Upload .txt, .md, .pdf, or .docx.");
}
