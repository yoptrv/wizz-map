import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseHistory,
  saveLocation,
  updateVisit,
  clearHistory,
  deleteHistoryBefore,
  HISTORY_KEY,
} from "@/app/lib/local-history";

test("history validates URLs, keeps newest 200 entries, and deduplicates photo codes", async (t) => {
  const values = new Map();
  const previous = new Map();
  for (const [key, value] of Object.entries({
    localStorage: {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
    },
    window: { dispatchEvent() {} },
    navigator: {},
  })) {
    previous.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, { configurable: true, value });
  }
  t.after(() => {
    for (const [key, descriptor] of previous) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else Reflect.deleteProperty(globalThis, key);
    }
  });
  const data = {
    photoAddress: "Jl Contoh",
    latitude: -6.1,
    longitude: 106.1,
    photoCode: "ABC",
  };
  const match = { status: "unchecked", reason: "Belum dicek" };
  const saved = await saveLocation(data, match);
  const duplicated = await saveLocation({ ...data, photoCode: " abc " }, match);
  assert.equal(duplicated.isDuplicate, true);
  assert.equal(duplicated.entry.id, saved.entry.id);
  assert.equal(parseHistory(values.get(HISTORY_KEY)).length, 1);
  await updateVisit(saved.entry.id, "visited", "Selesai kunjungan");
  assert.equal(
    parseHistory(values.get(HISTORY_KEY))[0].note,
    "Selesai kunjungan",
  );
  assert.equal(parseHistory(values.get(HISTORY_KEY))[0].status, "visited");
  assert.equal(
    parseHistory(
      JSON.stringify([
        { ...saved.entry, mapsSearchUrl: "javascript:alert(1)" },
      ]),
    ).length,
    0,
  );
  assert.equal(
    parseHistory(
      JSON.stringify([
        { ...saved.entry, mapsDirUrl: "https://evil.example/maps/" },
      ]),
    ).length,
    0,
  );
  const many = Array.from({ length: 205 }, (_, index) => ({
    ...saved.entry,
    id: `id-${index}`,
    data: { ...data, photoCode: `code-${index}` },
    createdAt: new Date(Date.UTC(2026, 0, 1, 0, index)).toISOString(),
  }));
  const limited = parseHistory(JSON.stringify(many));
  assert.equal(limited.length, 200);
  assert.equal(limited[0].id, "id-204");
  const newer = {
    ...saved.entry,
    id: "newer",
    createdAt: "2099-01-01T00:00:00.000Z",
  };
  assert.equal(
    parseHistory(JSON.stringify([saved.entry, newer]))[0].id,
    "newer",
  );
  values.set(HISTORY_KEY, JSON.stringify([saved.entry, newer]));
  await deleteHistoryBefore("2098-01-01");
  assert.equal(parseHistory(values.get(HISTORY_KEY)).length, 1);
  values.set(HISTORY_KEY, "corrupt");
  await assert.rejects(saveLocation(data, match), /Riwayat/);
  await clearHistory();
  assert.deepEqual(parseHistory(values.get(HISTORY_KEY)), []);
});
