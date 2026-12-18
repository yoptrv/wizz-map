import { getSession } from "@/app/lib/auth";
import { validateImageFile } from "@/app/lib/file-security";
import { checkUserIpRateLimit } from "@/app/lib/rate-limit";
import { recordError, recordRequest } from "@/app/lib/app-metrics";
import { LIMITS, ocrProviderResponseSchema, uploadMetadataSchema } from "@/app/lib/schemas";
import { parseTimemark } from "@/app/lib/timemark-parser";
import { buildGoogleMapsUrls } from "@/app/lib/maps-url";

function failure(message: string, status: number, retryAfter?: number) {
  recordError("ocr");
  return Response.json({ message }, { status, headers: {
    "Cache-Control": "no-store",
    ...(retryAfter ? { "Retry-After": String(retryAfter) } : {}),
  } });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return failure("Sesi berakhir. Silakan masuk kembali.", 401);
  recordRequest("ocr");
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return failure("Asal permintaan tidak diizinkan.", 403);
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const limit = checkUserIpRateLimit("ocr", session.role, ip, LIMITS.ocrRequestsPerMinute, 60_000);
  if (!limit.allowed) return failure("Batas pembacaan foto tercapai. Tunggu sebentar lalu coba lagi.", 429, limit.retryAfter);
  if (!request.headers.get("content-type")?.startsWith("multipart/form-data")) return failure("Kirim foto melalui formulir upload.", 400);
  // Bound the complete body, including multipart overhead, before parsing it.
  const maximumBody = LIMITS.uploadBytes + 64_000;
  if (Number(request.headers.get("content-length")) > maximumBody) return failure("Foto terlalu besar. Kompres hingga maksimal 1 MB.", 413);
  let file: File;
  try {
    if (!request.body) return failure("Pilih satu foto untuk dibaca.", 400);
    const reader = request.body.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    try {
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        size += chunk.value.byteLength;
        if (size > maximumBody) {
          await reader.cancel();
          return failure("Foto terlalu besar. Kompres hingga maksimal 1 MB.", 413);
        }
        chunks.push(chunk.value);
      }
    } finally {
      reader.releaseLock();
    }
    const body = Buffer.concat(chunks);
    const form = await new Response(body, { headers: { "Content-Type": request.headers.get("content-type")! } }).formData();
    const input = form.get("file");
    if (!(input instanceof File) || form.getAll("file").length !== 1) return failure("Pilih tepat satu foto untuk dibaca.", 400);
    const metadata = uploadMetadataSchema.safeParse(input);
    if (!metadata.success) return failure("Gunakan JPEG, PNG, atau WebP maksimal 1 MB.", input.size > LIMITS.uploadBytes ? 413 : 400);
    file = input;
    validateImageFile(new Uint8Array(await file.arrayBuffer()), file.type);
  } catch {
    return failure("File foto tidak valid. Pilih ulang JPEG, PNG, atau WebP yang asli.", 400);
  }
  const apiKey = process.env.OCR_SPACE_API_KEY;
  if (!apiKey) return failure("Layanan pembacaan foto belum dikonfigurasi. Hubungi pengelola.", 503);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), LIMITS.ocrTimeoutMs);
  try {
    const form = new FormData();
    // Replace the original filename to avoid forwarding identifying metadata.
    const extension = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[file.type];
    form.set("file", file, `photo.${extension}`);
    form.set("OCREngine", "2");
    form.set("isOverlayRequired", "false");
    form.set("isCreateSearchablePdf", "false");
    const response = await fetch("https://api.ocr.space/parse/image", {
      method: "POST", headers: { apikey: apiKey }, body: form,
      signal: controller.signal, cache: "no-store",
    });
    if (!response.ok) return failure("Layanan OCR sedang bermasalah. Coba lagi sebentar.", 502);
    const result = ocrProviderResponseSchema.safeParse(await response.json());
    if (!result.success || result.data.IsErroredOnProcessing || result.data.OCRExitCode !== 1 ||
      !result.data.ParsedResults?.length || result.data.ParsedResults.some((page) => page.FileParseExitCode !== 1)) {
      return failure("Foto belum berhasil dibaca. Unggah foto yang lebih jelas atau coba lagi.", 502);
    }
    const text = result.data.ParsedResults.map((page) => page.ParsedText).join("\n");
    const data = parseTimemark(text);
    return Response.json({ data, ...buildGoogleMapsUrls(data) }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return failure(controller.signal.aborted
      ? "Pembacaan melewati 12 detik. Periksa koneksi lalu coba lagi."
      : "Layanan OCR tidak dapat dihubungi. Coba lagi sebentar.", controller.signal.aborted ? 504 : 502);
  } finally {
    clearTimeout(timeout);
  }
}
