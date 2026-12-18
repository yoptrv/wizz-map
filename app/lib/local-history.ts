import {
  historyEntrySchema,
  LIMITS,
  manualLocationSchema,
  visitUpdateSchema,
} from "@/app/lib/schemas";
import {
  buildGoogleMapsUrls,
  isAllowedGoogleMapsUrl,
} from "@/app/lib/maps-url";
import type {
  AddressMatchResult,
  ExtractedLocation,
  HistoryEntry,
  VisitStatus,
} from "@/app/types/survey";

export const HISTORY_KEY = "wizzmaps_history_v1";
const HISTORY_EVENT = "wizzmaps-history-change";

export function parseHistory(raw: string | null): HistoryEntry[] {
  if (!raw) return [];
  if (raw === "unavailable")
    throw new Error(
      "Penyimpanan browser tidak tersedia. Periksa izin penyimpanan perangkat.",
    );
  let input: unknown;
  try {
    input = JSON.parse(raw);
  } catch {
    throw new Error(
      "Riwayat tidak dapat dibaca. Bersihkan riwayat untuk memulai kembali.",
    );
  }
  if (!Array.isArray(input))
    throw new Error(
      "Format riwayat tidak valid. Bersihkan riwayat untuk memulai kembali.",
    );
  const valid: HistoryEntry[] = [];
  const codes = new Set<string>();
  const ids = new Set<string>();
  const parsedEntries = input
    .flatMap((item) => {
      const parsed = historyEntrySchema.safeParse(item);
      return parsed.success ? [parsed.data] : [];
    })
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  for (const value of parsedEntries) {
    if (
      !isAllowedGoogleMapsUrl(value.mapsSearchUrl) ||
      (value.mapsDirUrl && !isAllowedGoogleMapsUrl(value.mapsDirUrl))
    )
      continue;
    const code = value.data.photoCode?.trim().toUpperCase();
    if (ids.has(value.id) || (code && codes.has(code))) continue;
    ids.add(value.id);
    if (code) codes.add(code);
    valid.push(value);
  }
  return valid.slice(0, LIMITS.historyEntries);
}

export function historySnapshot(): string | null {
  try {
    return localStorage.getItem(HISTORY_KEY);
  } catch {
    return "unavailable";
  }
}

export function subscribeHistory(callback: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === HISTORY_KEY || event.key === null) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(HISTORY_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(HISTORY_EVENT, callback);
  };
}

async function mutateHistory<T>(
  change: (entries: HistoryEntry[]) => { entries: HistoryEntry[]; result: T },
  clear = false,
): Promise<T> {
  const transaction = () => {
    try {
      const entries = clear
        ? []
        : parseHistory(localStorage.getItem(HISTORY_KEY));
      const updated = change(entries);
      localStorage.setItem(
        HISTORY_KEY,
        JSON.stringify(updated.entries.slice(0, LIMITS.historyEntries)),
      );
      window.dispatchEvent(new Event(HISTORY_EVENT));
      return updated.result;
    } catch (error) {
      if (error instanceof Error && /riwayat/i.test(error.message)) throw error;
      throw new Error(
        "Riwayat gagal disimpan. Periksa ruang penyimpanan dan izin browser.",
      );
    }
  };
  if (navigator.locks) return navigator.locks.request(HISTORY_KEY, transaction);
  return transaction();
}

export function saveLocation(
  data: ExtractedLocation,
  match: AddressMatchResult,
) {
  const parsed = manualLocationSchema.parse(data);
  const urls = buildGoogleMapsUrls(parsed);
  if (!urls.mapsSearchUrl)
    throw new Error("Isi koordinat atau alamat sebelum menyimpan.");
  const searchUrl = urls.mapsSearchUrl;
  return mutateHistory((entries) => {
    const code = parsed.photoCode?.trim().toUpperCase();
    const existing = code
      ? entries.find(
          (entry) => entry.data.photoCode?.trim().toUpperCase() === code,
        )
      : undefined;
    if (existing)
      return { entries, result: { entry: existing, isDuplicate: true } };
    const entry = historyEntrySchema.parse({
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      data: parsed,
      match,
      status: "pending",
      note: "",
      mapsSearchUrl: searchUrl,
      mapsDirUrl: urls.mapsDirUrl,
    });
    return {
      entries: [entry, ...entries],
      result: { entry, isDuplicate: false },
    };
  });
}

export function updateVisit(id: string, status: VisitStatus, note: string) {
  const update = visitUpdateSchema.parse({ status, note });
  return mutateHistory((entries) => {
    if (!entries.some((entry) => entry.id === id))
      throw new Error("Entri riwayat sudah dihapus. Muat ulang daftar.");
    return {
      entries: entries.map((entry) =>
        entry.id === id ? { ...entry, ...update } : entry,
      ),
      result: undefined,
    };
  });
}

export function deleteHistory(id: string) {
  return mutateHistory((entries) => ({
    entries: entries.filter((entry) => entry.id !== id),
    result: undefined,
  }));
}

export function deleteHistoryBefore(date: string) {
  const cutoff = new Date(`${date}T00:00:00`).getTime();
  if (!Number.isFinite(cutoff))
    throw new Error("Pilih tanggal batas penghapusan yang valid.");
  return mutateHistory((entries) => ({
    entries: entries.filter((entry) => Date.parse(entry.createdAt) >= cutoff),
    result: undefined,
  }));
}

export function clearHistory() {
  return mutateHistory(() => ({ entries: [], result: undefined }), true);
}
