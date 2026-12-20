import { uploadMetadataSchema } from "@/app/lib/schemas";

export function detectImageMime(bytes: Uint8Array): "image/jpeg" | "image/png" | "image/webp" | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (png.every((value, index) => bytes[index] === value)) return "image/png";
  if (bytes.length >= 12 &&
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) return "image/webp";
  return null;
}

// Android document providers can return a missing or generic MIME type.
// Read only the signature so large originals are not loaded into an ArrayBuffer.
export async function normalizePickedImage(file: Blob): Promise<Blob> {
  let header: Uint8Array;
  try {
    header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  } catch {
    throw new Error("Foto tidak dapat dibaca dari penyimpanan. Unduh ke HP atau pilih ulang melalui Galeri.");
  }
  const mime = detectImageMime(header);
  if (!mime) {
    throw new Error("Format foto tidak valid. Pilih file JPEG, PNG, atau WebP yang dapat dibuka di Galeri.");
  }
  return file.type === mime ? file : file.slice(0, file.size, mime);
}

export function validateImageFile(bytes: Uint8Array, declaredMime: string) {
  const metadata = uploadMetadataSchema.safeParse({ size: bytes.byteLength, type: declaredMime });
  if (!metadata.success) throw new Error("Gunakan foto JPEG, PNG, atau WebP berukuran maksimal 1 MB.");
  const mime = detectImageMime(bytes);
  if (!mime || mime !== metadata.data.type) throw new Error("Isi file tidak sesuai format gambar. Pilih ulang foto JPEG, PNG, atau WebP yang valid.");
  return mime;
}
