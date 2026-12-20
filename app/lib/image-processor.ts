"use client";

import { LIMITS } from "@/app/lib/schemas";
import { normalizePickedImage } from "@/app/lib/file-security";
import type { ExtractedLocation } from "@/app/types/survey";

function encodeJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob?.type === "image/jpeg") resolve(blob);
        else
          reject(
            new Error(
              "Foto gagal dikompres. Pilih ulang foto atau coba browser lain.",
            ),
          );
      },
      "image/jpeg",
      quality,
    );
  });
}

export async function processImage(
  file: Blob,
  timemarkCrop = false,
  signal?: AbortSignal,
): Promise<Blob> {
  signal?.throwIfAborted();
  const url = URL.createObjectURL(file);
  const image = new Image();
  const canvas = document.createElement("canvas");
  let abortDecode: (() => void) | undefined;
  try {
    await new Promise<void>((resolve, reject) => {
      abortDecode = () => reject(new Error("Pemrosesan foto dibatalkan."));
      signal?.addEventListener("abort", abortDecode, { once: true });
      image.onload = () => resolve();
      image.onerror = () =>
        reject(new Error("Foto tidak dapat dibuka. Pilih gambar yang valid."));
      image.src = url;
    });
    const width = image.naturalWidth;
    const height = image.naturalHeight;
    if (!width || !height)
      throw new Error("Ukuran foto tidak valid. Pilih ulang foto.");
    const cropHeight = timemarkCrop
      ? Math.max(1, Math.round(height * LIMITS.timemarkCropRatio))
      : height;
    let maxSide = LIMITS.imageMaxSide as number;
    // If quality alone is insufficient, reduce dimensions while keeping JPEG quality readable.
    while (maxSide >= 256) {
      const scale = Math.min(1, maxSide / Math.max(width, cropHeight));
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(cropHeight * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Browser tidak mendukung pemrosesan foto.");
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(
        image,
        0,
        height - cropHeight,
        width,
        cropHeight,
        0,
        0,
        canvas.width,
        canvas.height,
      );
      for (const quality of [0.85, 0.81, 0.78]) {
        signal?.throwIfAborted();
        const blob = await encodeJpeg(canvas, quality);
        if (blob.size < LIMITS.compressedBytes) return blob;
      }
      maxSide = Math.floor(maxSide * 0.8);
    }
    throw new Error(
      "Foto masih terlalu besar. Pilih foto beresolusi lebih rendah.",
    );
  } finally {
    if (abortDecode) signal?.removeEventListener("abort", abortDecode);
    image.onload = null;
    image.onerror = null;
    image.src = "";
    URL.revokeObjectURL(url);
    canvas.width = 0;
    canvas.height = 0;
  }
}

// The queue awaits this operation per photo, keeping OCR concurrency at one.
export async function processImageWithFallback(
  file: Blob,
  recognize: (image: Blob) => Promise<ExtractedLocation>,
  timemark = true,
  onCompress?: () => void,
  signal?: AbortSignal,
): Promise<ExtractedLocation> {
  onCompress?.();
  signal?.throwIfAborted();
  const source = await normalizePickedImage(file);
  const result = await recognize(await processImage(source, timemark, signal));
  if (
    timemark &&
    (result.latitude === undefined || result.longitude === undefined)
  ) {
    onCompress?.();
    return recognize(await processImage(source, false, signal));
  }
  return result;
}
