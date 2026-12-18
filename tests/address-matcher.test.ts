import { test } from "node:test";
import assert from "node:assert/strict";
import { matchAddresses, normalizeAddress } from "@/app/lib/address-matcher";

test("normalizes case, abbreviations, punctuation, house and RT/RW numbers", () => {
  assert.equal(normalizeAddress(" JL. MÁWAR   Raya No. 10, Kel. Melati Kec. Tebet RT 01/02 "), "jalan mawar raya kelurahan melati kecamatan tebet");
  assert.equal(matchAddresses("Jl. Mawar Raya No 10, Kel. Melati, Kec. Tebet 12810", "Jalan Mawar Raya, Kelurahan Melati, Kecamatan Tebet, 12810, Indonesia").status, "matched");
});
test("returns partial when only some address keywords agree", () => {
  assert.equal(matchAddresses("Jl Mawar, Melati, Jakarta", "Melati, Jakarta, Indonesia").status, "partial");
  assert.equal(matchAddresses("Jl Mawar Raya 12810", "Jalan Mawar Raya 12820").status, "partial");
});
test("different streets override shared city and postcode", () => {
  const result = matchAddresses("Jl Mawar, Tebet, Jakarta 12810", "Jalan Kenanga, Tebet, Jakarta 12810");
  assert.equal(result.status, "mismatch");
  assert.ok(result.reason.length > 0);
  assert.equal(matchAddresses("Bandung", "Surabaya").status, "mismatch");
});

test("different kelurahan or kecamatan prevents a full match despite a shared street", () => {
  for (const label of ["Kelurahan", "Kecamatan"]) {
    const result = matchAddresses(
      `Jl Raden Ajeng Kartini Raya Selatan, ${label} Melati, Jakarta`,
      `Jalan Raden Ajeng Kartini Raya Selatan, ${label} Kenanga, Jakarta`,
    );
    assert.equal(result.status, "partial");
  }
});
test("empty, unavailable or generic-only addresses remain unchecked", () => {
  for (const [photo, resolved] of [["", "Jakarta"], ["Jakarta", ""], ["Jalan Kota Indonesia", "Jakarta"]]) {
    assert.equal(matchAddresses(photo, resolved).status, "unchecked");
  }
  assert.equal(matchAddresses(undefined, null).status, "unchecked");
});
