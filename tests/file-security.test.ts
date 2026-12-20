import { test } from "node:test";
import assert from "node:assert/strict";
import { detectImageMime, normalizePickedImage, validateImageFile } from "@/app/lib/file-security";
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

test("normalizes images with missing or incorrect MIME from document pickers", async (t) => {
  for (const [bytes, expected, declared] of [
    [jpeg, "image/jpeg", ""],
    [jpeg, "image/jpeg", "image/jpg"],
    [png, "image/png", "application/octet-stream"],
    [webp, "image/webp", "image/jpeg"],
  ] as const) {
    const file = new File([bytes], "photo", { type: declared });
    const slice = t.mock.method(file, "slice", file.slice.bind(file));
    const normalized = await normalizePickedImage(file);
    assert.equal(normalized.type, expected);
    assert.equal(normalized.size, file.size);
    assert.deepEqual(new Uint8Array(await normalized.arrayBuffer()), bytes);
    assert.deepEqual(slice.mock.calls[0].arguments, [0, 12]);
  }

  const valid = new File([jpeg], "photo.jpg", { type: "image/jpeg" });
  assert.equal(await normalizePickedImage(valid), valid);
});

test("rejects invalid signatures and explains inaccessible document provider files", async (t) => {
  await assert.rejects(
    normalizePickedImage(new File(["not a photo"], "fake.jpg", { type: "image/jpeg" })),
    /Format foto tidak valid/,
  );
  await assert.rejects(normalizePickedImage(new File([], "empty.jpg")), /Format foto tidak valid/);
  const unreadable = new File([jpeg], "photo.jpg");
  t.mock.method(unreadable, "slice", () => {
    throw new DOMException("Cannot read file", "NotReadableError");
  });
  await assert.rejects(normalizePickedImage(unreadable), /Unduh ke HP atau pilih ulang melalui Galeri/);
});
