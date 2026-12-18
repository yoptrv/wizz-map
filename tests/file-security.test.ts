import { test } from "node:test";
import assert from "node:assert/strict";
import { detectImageMime, validateImageFile } from "@/app/lib/file-security";
import { LIMITS } from "@/app/lib/schemas";

const jpeg = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0]);
const png = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const webp = Uint8Array.from([0x52, 0x49, 0x46, 0x46, 4, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);

test("accepts JPEG, PNG, WebP signatures with matching MIME", () => {
  assert.equal(validateImageFile(jpeg, "image/jpeg"), "image/jpeg");
  assert.equal(validateImageFile(png, "image/png"), "image/png");
  assert.equal(validateImageFile(webp, "image/webp"), "image/webp");
});
test("rejects fake files, MIME mismatch, empty and truncated headers", () => {
  for (const bytes of [new Uint8Array(), new TextEncoder().encode("<script>fake</script>"), jpeg.slice(0, 2), png.slice(0, 4), webp.slice(0, 10)]) {
    assert.equal(detectImageMime(bytes), null);
    assert.throws(() => validateImageFile(bytes, "image/jpeg"));
  }
  assert.throws(() => validateImageFile(png, "image/jpeg"));
  assert.throws(() => validateImageFile(jpeg, "application/pdf"));
});
test("accepts exactly 1 MB and rejects one byte over the limit", () => {
  const bytes = new Uint8Array(LIMITS.uploadBytes);
  bytes.set(jpeg);
  assert.equal(validateImageFile(bytes, "image/jpeg"), "image/jpeg");
  const oversized = new Uint8Array(LIMITS.uploadBytes + 1);
  oversized.set(jpeg);
  assert.throws(() => validateImageFile(oversized, "image/jpeg"));
});
