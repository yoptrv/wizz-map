"use client";
import { processImageWithFallback } from "@/app/lib/image-processor";
import {
  apiErrorSchema,
  geocodeClientResponseSchema,
  ocrClientResponseSchema,
} from "@/app/lib/schemas";
import type { AddressMatchResult, ExtractedLocation } from "@/app/types/survey";

export const uncheckedMatch: AddressMatchResult = {
  status: "unchecked",
  reason: "Alamat belum diperiksa. Navigasi dapat digunakan.",
};

async function responseBody(response: Response): Promise<unknown> {
  const body: unknown = await response.json();
  if (!response.ok) {
    const error = apiErrorSchema.safeParse(body);
    throw new Error(
      error.success
        ? error.data.message
        : "Permintaan gagal. Periksa koneksi lalu coba lagi.",
    );
  }
  return body;
}

async function requestData(
  path: string,
  options: RequestInit,
  signal: AbortSignal,
  timeoutMs: number,
) {
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal.throwIfAborted();
  signal.addEventListener("abort", abort, { once: true });
  const timeout = setTimeout(abort, timeoutMs);
  try {
    const response = await fetch(path, {
      ...options,
      signal: controller.signal,
    });
    return await responseBody(response);
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener("abort", abort);
  }
}

export async function extractPhoto(
  file: File,
  timemark: boolean,
  signal: AbortSignal,
  onStage: (stage: "compressing" | "extracting") => void,
) {
  return processImageWithFallback(
    file,
    async (image) => {
      signal.throwIfAborted();
      onStage("extracting");
      const form = new FormData();
      form.set("file", image, "photo.jpg");
      const result = await requestData(
        "/api/ocr",
        { method: "POST", body: form },
        signal,
        20_000,
      );
      return ocrClientResponseSchema.parse(result).data;
    },
    timemark,
    () => {
      signal.throwIfAborted();
      onStage("compressing");
    },
    signal,
  );
}

export async function matchLocation(
  data: ExtractedLocation,
  signal: AbortSignal,
): Promise<AddressMatchResult> {
  if (data.latitude === undefined || data.longitude === undefined)
    return uncheckedMatch;
  try {
    const body = await requestData(
      "/api/reverse-geocode",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          latitude: data.latitude,
          longitude: data.longitude,
          photoAddress: data.photoAddress,
        }),
      },
      signal,
      6500,
    );
    const result = geocodeClientResponseSchema.parse(body);
    return {
      status: result.matchStatus,
      reason: result.matchReason,
      ...(result.resolvedAddress
        ? { resolvedAddress: result.resolvedAddress }
        : {}),
    };
  } catch {
    return {
      status: "unchecked",
      reason: "Alamat belum dapat diperiksa. Navigasi tetap dapat digunakan.",
    };
  }
}
