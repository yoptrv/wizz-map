import type { AddressMatchResult } from "@/app/types/survey";

export function normalizeAddress(value: string): string {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/\b(?:jl|jln)\b\.?/g, "jalan")
    .replace(/\bkel\b\.?/g, "kelurahan")
    .replace(/\bkec\b\.?/g, "kecamatan")
    .replace(/\bkab\b\.?/g, "kabupaten")
    .replace(/\b(?:no|nomor)\s*\.?\s*\d+[a-z]?\b/g, " ")
    .replace(/\b(?:rt|rw)\s*\.?\s*\d+(?:\s*\/\s*\d+)?/g, " ")
    .replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
}

const genericWords = new Set(["jalan", "kelurahan", "kecamatan", "kabupaten", "kota", "provinsi", "indonesia", "dki", "rt", "rw", "no", "nomor", "kode", "pos"]);

function keywords(value: string) {
  return new Set(value.split(" ").filter((word) => word.length > 1 && !genericWords.has(word) && !/^\d+$/.test(word)));
}

function street(value: string) {
  const segment = value.split(/[,\n]/).find((part) => /\b(?:jl|jln|jalan)\b/i.test(part));
  if (!segment) return "";
  return normalizeAddress(segment).replace(/^.*?\bjalan\s*/, "")
    .replace(/\b\d{5}\b/g, "")
    .split(/\b(?:kelurahan|kecamatan|kota|kabupaten|provinsi)\b/)[0].trim();
}

function locality(value: string, label: string) {
  const segments = value.split(/[,\n]/).map(normalizeAddress).join(",");
  const match = segments.match(new RegExp(`\\b${label}\\s+([^,]+)`));
  return match?.[1].split(/\b(?:kelurahan|kecamatan|kota|kabupaten|provinsi)\b/)[0]
    .replace(/\b\d{5}\b/g, "").trim() ?? "";
}

export function matchAddresses(photoAddress?: string | null, resolvedAddress?: string | null): AddressMatchResult {
  const photo = normalizeAddress(photoAddress ?? "");
  const resolved = normalizeAddress(resolvedAddress ?? "");
  const photoWords = keywords(photo);
  const resolvedWords = keywords(resolved);
  if (!photoWords.size || !resolvedWords.size) {
    return { status: "unchecked", reason: "Alamat belum cukup lengkap untuk dibandingkan." };
  }
  const common = [...photoWords].filter((word) => resolvedWords.has(word)).length;
  const coverage = common / Math.min(photoWords.size, resolvedWords.size);
  const photoStreet = street(photoAddress ?? "");
  const resolvedStreet = street(resolvedAddress ?? "");
  const streetMatches = photoStreet !== "" && photoStreet === resolvedStreet;
  const streetConflicts = photoStreet !== "" && resolvedStreet !== "" && !streetMatches;
  const photoPostcode = photo.match(/\b\d{5}\b/)?.[0];
  const resolvedPostcode = resolved.match(/\b\d{5}\b/)?.[0];
  const postcodeConflicts = Boolean(photoPostcode && resolvedPostcode && photoPostcode !== resolvedPostcode);
  if (streetConflicts) return { status: "mismatch", reason: "Nama jalan berbeda. Periksa kembali alamat foto dan pin." };
  if (postcodeConflicts) return { status: common ? "partial" : "mismatch", reason: "Kode pos berbeda. Periksa kembali wilayah tujuan." };
  const localityConflicts = ["kelurahan", "kecamatan"].some((label) => {
    const photoArea = locality(photoAddress ?? "", label);
    const resolvedArea = locality(resolvedAddress ?? "", label);
    return photoArea !== "" && resolvedArea !== "" && photoArea !== resolvedArea;
  });
  if (localityConflicts) return { status: common ? "partial" : "mismatch", reason: "Kelurahan atau kecamatan berbeda. Periksa kembali wilayah tujuan." };
  if (common >= 2 && coverage >= 0.75 && (streetMatches || (!photoStreet && !resolvedStreet))) {
    return { status: "matched", reason: "Kata kunci jalan atau wilayah sesuai." };
  }
  if (common || streetMatches || (photoPostcode && photoPostcode === resolvedPostcode)) {
    return { status: "partial", reason: "Sebagian alamat sesuai. Periksa jalan dan wilayah tujuan." };
  }
  return { status: "mismatch", reason: "Kata kunci alamat berbeda. Periksa kembali pin tujuan." };
}
