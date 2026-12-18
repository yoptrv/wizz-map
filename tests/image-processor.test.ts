import { test } from "node:test";
import assert from "node:assert/strict";
import { processImage, processImageWithFallback } from "@/app/lib/image-processor";

test("resizes, crops, retries full image once, and cleans resources even after decode failure", async (t) => {
  const originalImage = Object.getOwnPropertyDescriptor(globalThis, "Image");
  const originalDocument = Object.getOwnPropertyDescriptor(globalThis, "document");
  t.after(() => {
    if (originalImage) Object.defineProperty(globalThis, "Image", originalImage);
    else Reflect.deleteProperty(globalThis, "Image");
    if (originalDocument) Object.defineProperty(globalThis, "document", originalDocument);
    else Reflect.deleteProperty(globalThis, "document");
  });
  let failDecode = false;
  class TestImage {
    naturalWidth = 2400;
    naturalHeight = 3200;
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    set src(value: string) {
      if (value) queueMicrotask(() => failDecode ? this.onerror?.() : this.onload?.());
    }
  }
  const rectangles: number[][] = [];
  const dimensions: number[][] = [];
  const canvases: { width: number; height: number }[] = [];
  Object.defineProperty(globalThis, "Image", { configurable: true, value: TestImage });
  Object.defineProperty(globalThis, "document", { configurable: true, value: {
    createElement() {
      const canvas = {
        width: 0, height: 0,
        getContext: () => ({
          fillStyle: "",
          fillRect() {},
          drawImage(_image: unknown, ...rectangle: number[]) { rectangles.push(rectangle); },
        }),
        toBlob(callback: (blob: Blob) => void) {
          dimensions.push([canvas.width, canvas.height]);
          callback(new Blob(["compressed"], { type: "image/jpeg" }));
        },
      };
      canvases.push(canvas);
      return canvas;
    },
  } });
  const create = t.mock.method(URL, "createObjectURL", () => "blob:test");
  const revoke = t.mock.method(URL, "revokeObjectURL", () => {});
  let calls = 0;
  const result = await processImageWithFallback(new Blob(), async () => {
    calls += 1;
    return calls === 1 ? { photoAddress: "Jl Contoh" } : { photoAddress: "Jl Contoh", latitude: -6.1, longitude: 106.1 };
  });
  assert.equal(result.latitude, -6.1);
  assert.equal(calls, 2);
  assert.equal(rectangles[0][1], 1760);
  assert.equal(rectangles[0][3], 1440);
  assert.equal(rectangles[1][1], 0);
  assert.ok(dimensions.every(([width, height]) => Math.max(width, height) <= 1280));
  failDecode = true;
  await assert.rejects(processImage(new Blob()), /tidak dapat dibuka/);
  assert.equal(create.mock.callCount(), 3);
  assert.equal(revoke.mock.callCount(), 3);
  assert.ok(canvases.every((canvas) => canvas.width === 0 && canvas.height === 0));
});
