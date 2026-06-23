import { PDFDocument } from "pdf-lib";

export interface CompressedPdf {
  name: string;
  originalSize: number;
  compressedSize: number;
  blob: Blob;
}

export async function compressPdf(file: File): Promise<CompressedPdf> {
  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(arrayBuffer, {
    ignoreEncryption: true,
  });

  // メタデータ除去で軽量化
  pdfDoc.setTitle("");
  pdfDoc.setAuthor("");
  pdfDoc.setSubject("");
  pdfDoc.setKeywords([]);
  pdfDoc.setProducer("");
  pdfDoc.setCreator("");

  const pdfBytes = await pdfDoc.save({ useObjectStreams: true });
  const blob = new Blob([pdfBytes.buffer as ArrayBuffer], { type: "application/pdf" });

  return {
    name: file.name,
    originalSize: file.size,
    compressedSize: blob.size,
    blob,
  };
}
