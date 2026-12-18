import { test } from "node:test";
import assert from "node:assert/strict";
import { queueReducer } from "@/app/store/queue-reducer";
import type { QueueItem } from "@/app/types/survey";
const data = { photoAddress: "Jl Contoh", latitude: -6.1, longitude: 106.1 };
const match = { status: "unchecked" as const, reason: "Belum dicek" };

test("queue caps batches and ignores late geocoding after an edit or save", () => {
  const item: QueueItem = {
    id: "one",
    name: "photo.jpg",
    revision: 1,
    status: { stage: "ready", data, match, isDuplicate: false },
  };
  let state = queueReducer([], { type: "add", items: [item] });
  state = queueReducer(state, {
    type: "set",
    id: "one",
    revision: 2,
    status: {
      stage: "ready",
      data: { ...data, photoAddress: "Alamat baru" },
      match,
      isDuplicate: false,
    },
  });
  const stale = queueReducer(state, {
    type: "match",
    id: "one",
    revision: 1,
    match: { status: "mismatch", reason: "Lama" },
  });
  assert.deepEqual(stale, state);
  state = queueReducer(state, {
    type: "set",
    id: "one",
    status: { stage: "saving", data, match },
  });
  assert.deepEqual(
    queueReducer(state, {
      type: "match",
      id: "one",
      revision: 2,
      match: { status: "matched", reason: "Cocok" },
    }),
    state,
  );
  assert.equal(queueReducer(state, { type: "remove", id: "one" }).length, 0);
  const many = Array.from({ length: 11 }, (_, i) => ({
    ...item,
    id: String(i),
  }));
  assert.equal(queueReducer([], { type: "add", items: many }).length, 10);
});
