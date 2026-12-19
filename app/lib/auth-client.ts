import { apiErrorSchema } from "@/app/lib/schemas";
import type { LoginInput } from "@/app/types/survey";

export async function requestAuth(
  action: "login" | "logout",
  input?: LoginInput,
): Promise<void> {
  if (typeof AbortController === "undefined" || typeof fetch === "undefined") {
    throw new Error("Browser belum mendukung login. Coba perbarui browser.");
  }

  const controller = new AbortController();
  const timeoutMs = action === "login" ? 20_000 : 10_000;
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  let response: Response;
  let body: unknown;

  try {
    response = await fetch(`/api/auth/${action}`, {
      method: "POST",
      ...(input && {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      }),
      signal: controller.signal,
    });
    if (action === "logout" && response.status === 401) return;
    body = await response.json().catch(() => null);
  } catch {
    if (controller.signal.aborted) {
      throw new Error("Server terlalu lama merespons. Coba lagi sebentar.");
    }
    throw new Error("Tidak dapat terhubung ke server. Periksa jaringan lalu coba lagi.");
  } finally {
    clearTimeout(timeout);
  }

  if (controller.signal.aborted) {
    throw new Error("Server terlalu lama merespons. Coba lagi sebentar.");
  }

  if (!response.ok) {
    const result = apiErrorSchema.safeParse(body);
    throw new Error(
      result.success
        ? result.data.message
        : `Server sedang bermasalah (HTTP ${response.status}). Coba lagi sebentar.`,
    );
  }

  if (typeof body !== "object" || body === null || !("success" in body) || body.success !== true) {
    throw new Error("Respons server tidak sesuai. Coba lagi atau hubungi pengelola.");
  }
}
