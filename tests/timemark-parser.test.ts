import { test } from "node:test";
import assert from "node:assert/strict";
import { parseTimemark } from "@/app/lib/timemark-parser";

test("extracts normal Timemark fields", () => {
  assert.deepEqual(parseTimemark("Minggu, 11 Oktober 2026\nJl Contoh Raya No. 10, Jakarta Selatan 12530\n6.123456°S, 106.123456°E\nCatatan: Kunjungan Harian\nKode Foto: ABCDEF12345678"), {
    latitude: -6.123456, longitude: 106.123456,
    photoAddress: "Jl Contoh Raya No. 10, Jakarta Selatan 12530",
    photoTimestampText: "Minggu, 11 Oktober 2026", visitNoteRaw: "Kunjungan Harian", photoCode: "ABCDEF12345678",
  });
});
test("handles unusual whitespace, lowercase compass and line breaks", () => {
  const result = parseTimemark("Minggu, 11 Oktober 2026\r\nJl\tContoh\u00a0Raya\r\n6 . 123456 ° s ,\r\n 106 . 123456 ° e\r\nKode  Foto : XYZ");
  assert.equal(result.latitude, -6.123456);
  assert.equal(result.longitude, 106.123456);
  assert.equal(result.photoAddress, "Jl Contoh Raya");
  assert.equal(result.photoCode, "XYZ");
});
test("handles signed decimal coordinates and Unicode minus", () => {
  for (const minus of ["-", "−"]) {
    const result = parseTimemark(`Jl Contoh\n${minus}6.123456, 106.123456`);
    assert.equal(result.latitude, -6.123456);
    assert.equal(result.longitude, 106.123456);
    assert.equal(result.photoAddress, "Jl Contoh");
  }
});
test("validates Indonesia bounds including N and W signs", () => {
  for (const pair of ["40.1234°N, 106.1234°E", "6.1234°S, 106.1234°W", "-12.5, 106.1", "-6.1, 142.0"]) {
    const result = parseTimemark(`Jl Contoh\n${pair}\nCatatan: Lanjut`);
    assert.equal(result.latitude, undefined);
    assert.equal(result.longitude, undefined);
    assert.equal(result.photoAddress, "Jl Contoh");
    assert.equal(result.visitNoteRaw, "Lanjut");
  }
  assert.equal(parseTimemark("6.5°N, 94.5°E").latitude, 6.5);
  assert.equal(parseTimemark("-11.5, 141.5").longitude, 141.5);
});
test("preserves usable partial data without inventing coordinates", () => {
  const result = parseTimemark("11 Oktober 2026\nJl Contoh No 10\n6.1234°S, 106.\nKode Foto: ABC");
  assert.equal(result.latitude, undefined);
  assert.equal(result.longitude, undefined);
  assert.equal(result.photoAddress, "Jl Contoh No 10");
  assert.equal(result.photoCode, "ABC");
  assert.deepEqual(parseTimemark(""), { photoAddress: "" });
  assert.deepEqual(parseTimemark("Jl Contoh\nCatatan: cek manual"), { photoAddress: "Jl Contoh", visitNoteRaw: "cek manual" });
});

test("keeps weekday words in street names and rejects oversized coordinate numbers", () => {
  const result = parseTimemark("Jl Pasar Minggu No 10\n9996.1234°S, 106.1234°E");
  assert.equal(result.photoAddress, "Jl Pasar Minggu No 10");
  assert.equal(result.photoTimestampText, undefined);
  assert.equal(result.latitude, undefined);
});
