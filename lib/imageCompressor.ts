import imageCompression from "browser-image-compression";

export interface CompressedImage {
  name: string;
  originalSize: number;
  compressedSize: number;
  blob: Blob;
}

export type CompressionMode = "auto" | "quality" | "aggressive";

async function compressOnce(
  file: File,
  maxSizeMB: number,
  mode: CompressionMode
): Promise<Blob> {
  const qualityMap: Record<CompressionMode, number> = {
    auto: 0.8,
    quality: 0.92,
    aggressive: 0.6,
  };

  const options = {
    maxSizeMB,
    maxWidthOrHeight: mode === "aggressive" ? 1920 : 3840,
    useWebWorker: true,
    initialQuality: qualityMap[mode],
    alwaysKeepResolution: mode === "quality",
  };

  return await imageCompression(file, options);
}

export async function compressImage(
  file: File,
  targetMB: number,
  mode: CompressionMode
): Promise<CompressedImage> {
  const safeMB = targetMB * 0.95;
  const compressed = await compressOnce(file, safeMB, mode);

  return {
    name: file.name,
    originalSize: file.size,
    compressedSize: compressed.size,
    blob: compressed,
  };
}
