import { coordinatesSchema, extractedLocationSchema, LIMITS } from "@/app/lib/schemas";
import type { ExtractedLocation } from "@/app/types/survey";

const number = "(\\d{1,3}\\s*\\.\\s*\\d+)";
const directional = new RegExp(`(?<![\\d.+-])${number}\\s*°?\\s*([NS])\\s*[,;]?\\s*${number}\\s*°?\\s*([EW])\\b`, "i");
const decimal = /(?<![\d.])([+-]?\d{1,3}\.\d+)\s*[,;]\s*([+-]?\d{1,3}\.\d+)(?![\d.])/;
const timestamp = /^(?:senin|selasa|rabu|kamis|jumat|sabtu|minggu)\s*,?\s*\d{1,2}\b|\b\d{1,2}\s+(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)\s+\d{4}\b|\b\d{4}[-/]\d{1,2}[-/]\d{1,2}\b|\b\d{1,2}[-/]\d{1,2}[-/]\d{4}\b/i;
const coordinateFragment = /°|\b[NS]\s*[,;]?\s*\d|[+-]?\d{1,3}\.\d+\s*[,;]/i;

export function parseTimemark(text: string): ExtractedLocation {
  const lines = text.slice(0, LIMITS.ocrTextCharacters).normalize("NFKC")
    .replace(/\u2212/g, "-").split(/\r?\n/)
    .map((line) => line.replace(/[^\S\n]+/g, " ").trim()).filter(Boolean);
  const joined = lines.join("\n");
  const compass = directional.exec(joined);
  const signed = compass ? null : decimal.exec(joined);
  let latitude: number | undefined;
  let longitude: number | undefined;
  if (compass) {
    latitude = Number(compass[1].replace(/\s/g, "")) * (compass[2].toUpperCase() === "S" ? -1 : 1);
    longitude = Number(compass[3].replace(/\s/g, "")) * (compass[4].toUpperCase() === "W" ? -1 : 1);
  } else if (signed) {
    latitude = Number(signed[1]);
    longitude = Number(signed[2]);
  }
  const coordinates = coordinatesSchema.safeParse({ latitude, longitude });
  const dateIndex = lines.findIndex((line) => timestamp.test(line));
  const coordIndex = lines.findIndex((line) => directional.test(line) || decimal.test(line) || coordinateFragment.test(line));
  const addressLines = lines.slice(dateIndex >= 0 ? dateIndex + 1 : 0, coordIndex >= 0 ? coordIndex : lines.length)
    .filter((line) => !/^(?:kode\s*foto|catatan)\s*:/i.test(line) && !timestamp.test(line));
  const photoCode = lines.find((line) => /^kode\s*foto\s*:/i.test(line))?.replace(/^kode\s*foto\s*:\s*/i, "").slice(0, 100);
  const visitNoteRaw = lines.find((line) => /^catatan\s*:/i.test(line))?.replace(/^catatan\s*:\s*/i, "").slice(0, 2000);
  return extractedLocationSchema.parse({
    ...(coordinates.success ? coordinates.data : {}),
    photoAddress: addressLines.join(" ").slice(0, 2000),
    ...(photoCode ? { photoCode } : {}),
    ...(visitNoteRaw ? { visitNoteRaw } : {}),
    ...(dateIndex >= 0 ? { photoTimestampText: lines[dateIndex].slice(0, 200) } : {}),
  });
}
