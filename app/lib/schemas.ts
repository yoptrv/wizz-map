import { z } from "zod";

export const LIMITS = {
  batchPhotos: 10,
  uploadBytes: 1_000_000,
  compressedBytes: 900_000,
  historyEntries: 200,
  imageMaxSide: 1280,
  timemarkCropRatio: 0.45,
  ocrTimeoutMs: 12_000,
  ocrRequestsPerMinute: 20,
  ocrTextCharacters: 20_000,
  geocodeTimeoutMs: 5_000,
  geocodeIntervalMs: 1_000,
  geocodeCacheEntries: 200,
  geocodeCacheTtlMs: 24 * 60 * 60 * 1000,
  latitude: { min: -11.5, max: 6.5 },
  longitude: { min: 94.5, max: 141.5 },
} as const;

export const imageMimeSchema = z.enum([
  "image/jpeg",
  "image/png",
  "image/webp",
]);
export const uploadMetadataSchema = z.object({
  size: z.number().int().positive().max(LIMITS.uploadBytes),
  type: imageMimeSchema,
});
export const ocrProviderResponseSchema = z.object({
  IsErroredOnProcessing: z.boolean(),
  OCRExitCode: z.number(),
  ParsedResults: z
    .array(
      z.object({
        ParsedText: z.string().max(LIMITS.ocrTextCharacters),
        FileParseExitCode: z.number(),
      }),
    )
    .max(10)
    .optional(),
});

export const roleSchema = z.enum(["surveyor", "dev"]);
export const visitStatusSchema = z.enum([
  "pending",
  "visited",
  "not_found",
  "reschedule",
]);
export const matchStatusSchema = z.enum([
  "matched",
  "partial",
  "mismatch",
  "unchecked",
]);
export const loginSchema = z.strictObject({
  username: z.string().trim().min(1).max(100),
  password: z.string().min(1).max(256),
});
export const sessionSchema = z.strictObject({
  role: roleSchema,
  issuedAt: z.number().int().nonnegative(),
  expiresAt: z.number().int().positive(),
});
export const coordinatesSchema = z.object({
  latitude: z.number().min(LIMITS.latitude.min).max(LIMITS.latitude.max),
  longitude: z.number().min(LIMITS.longitude.min).max(LIMITS.longitude.max),
});
export const reverseGeocodeInputSchema = coordinatesSchema.extend({
  photoAddress: z.string().trim().max(2000).optional(),
});
export const nominatimResponseSchema = z.object({
  display_name: z.string().trim().min(1).max(2000),
});
export const extractedLocationSchema = coordinatesSchema
  .partial()
  .extend({
    photoAddress: z.string().max(2000),
    photoCode: z.string().max(100).optional(),
    visitNoteRaw: z.string().max(2000).optional(),
    photoTimestampText: z.string().max(200).optional(),
  })
  .refine(
    (value) =>
      (value.latitude === undefined) === (value.longitude === undefined),
    {
      message: "Latitude dan longitude harus diisi bersamaan.",
    },
  );
export const addressMatchSchema = z.object({
  status: matchStatusSchema,
  reason: z.string().max(2000),
  resolvedAddress: z.string().max(2000).optional(),
});

export const manualLocationSchema = extractedLocationSchema.refine(
  (value) =>
    value.latitude !== undefined || value.photoAddress.trim().length > 0,
  { message: "Isi koordinat lengkap atau alamat tujuan." },
);
export const historyEntrySchema = z.object({
  id: z.string().min(1).max(100),
  createdAt: z.string().refine((value) => Number.isFinite(Date.parse(value))),
  data: manualLocationSchema,
  match: addressMatchSchema,
  status: visitStatusSchema,
  note: z.string().max(2000),
  mapsSearchUrl: z.string().max(12000),
  mapsDirUrl: z.string().max(12000).nullable(),
});
export const visitUpdateSchema = z.object({
  status: visitStatusSchema,
  note: z.string().max(2000),
});
export const ocrClientResponseSchema = z.object({
  data: extractedLocationSchema,
});
export const geocodeClientResponseSchema = z.object({
  resolvedAddress: z.string().max(2000).nullable(),
  matchStatus: matchStatusSchema,
  matchReason: z.string().max(2000),
});
export const apiErrorSchema = z.object({ message: z.string().max(2000) });
export const VISIT_OPTIONS = [
  { value: "pending", label: "Belum dikunjungi" },
  { value: "visited", label: "Sudah dikunjungi" },
  { value: "not_found", label: "Tidak ditemukan" },
  { value: "reschedule", label: "Jadwalkan ulang" },
] as const;
