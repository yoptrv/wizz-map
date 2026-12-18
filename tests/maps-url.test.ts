import { test } from "node:test";
import assert from "node:assert/strict";
import { buildGoogleMapsUrls, isAllowedGoogleMapsUrl } from "@/app/lib/maps-url";

test("prioritizes valid coordinates and sets api=1 for search and directions", () => {
  const urls = buildGoogleMapsUrls({ latitude: -6.123456, longitude: 106.123456, photoAddress: "Alamat lain" });
  const search = new URL(urls.mapsSearchUrl!);
  const directions = new URL(urls.mapsDirUrl!);
  assert.equal(search.searchParams.get("query"), "-6.123456,106.123456");
  assert.equal(directions.searchParams.get("destination"), "-6.123456,106.123456");
  for (const url of [search, directions]) {
    assert.equal(url.searchParams.get("api"), "1");
    assert.equal(isAllowedGoogleMapsUrl(url.href), true);
  }
});
test("falls back to encoded address for missing, incomplete, or invalid coordinates", () => {
  for (const coordinates of [{}, { latitude: -6.1 }, { latitude: NaN, longitude: 106 }, { latitude: -50, longitude: 106 }]) {
    const urls = buildGoogleMapsUrls({ ...coordinates, photoAddress: "Jl Mawar & Melati #2, Jakarta" });
    const url = new URL(urls.mapsSearchUrl!);
    assert.equal(url.searchParams.get("query"), "Jl Mawar & Melati #2, Jakarta");
    assert.equal(url.searchParams.get("api"), "1");
    assert.equal(url.hash, "");
    assert.equal(urls.mapsDirUrl, null);
  }
  assert.deepEqual(buildGoogleMapsUrls({ photoAddress: "  " }), { mapsSearchUrl: null, mapsDirUrl: null });
});
test("rejects javascript, foreign hosts, credentials, ports, malformed and non-maps URLs", () => {
  for (const url of [
    "javascript:alert(1)", "data:text/html,test", "https://evil.example/maps/",
    "http://www.google.com/maps/", "//www.google.com/maps/", "/maps/search/",
    "https://google.com/maps/", "https://www.google.com.evil.example/maps/",
    "https://www.google.com@evil.example/maps/", "https://user@www.google.com/maps/",
    "https://www.google.com:444/maps/", "https://www.google.com/maps-evil/",
    "https://www.google.com/url?q=https://evil.example", "https://www.google.com/maps/../url",
    "https://www.google.com/maps/%2e%2e/url", " https://www.google.com/maps/",
    "https://www.google.com/\\evil", "https://www.google.com/maps/\n", "broken",
  ]) assert.equal(isAllowedGoogleMapsUrl(url), false, url);
});
