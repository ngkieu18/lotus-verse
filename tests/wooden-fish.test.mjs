import test from "node:test";
import assert from "node:assert/strict";
import { emptyProgress, readProgress, recordStrike, saveProgress, storageKey, strikeIntervalMs } from "../src/features/temple/wooden-fish/woodenFishService.ts";

test("a valid strike adds one game point and is limited by the cooldown", () => {
  assert.equal(recordStrike(emptyProgress, 1000, -Infinity, false), null);
  const first = recordStrike(emptyProgress, 1000, -Infinity, true);
  assert.deepEqual(first, { merit: 1, strikes: 1 });
  assert.equal(recordStrike(first, 1001, 1000, true), null);
  assert.deepEqual(recordStrike(first, 1000 + strikeIntervalMs, 1000, true), { merit: 2, strikes: 2 });
});

test("prototype progress survives reload and invalid stored data resets safely", () => {
  const items = new Map();
  const storage = {
    getItem: key => items.get(key) ?? null,
    setItem: (key, value) => items.set(key, value),
  };
  saveProgress(storage, { merit: 7, strikes: 7 });
  assert.deepEqual(readProgress(storage), { merit: 7, strikes: 7 });
  items.set(storageKey, '{"merit":-1,"strikes":4}');
  assert.deepEqual(readProgress(storage), emptyProgress);
  items.set(storageKey, "broken JSON");
  assert.deepEqual(readProgress(storage), emptyProgress);
});
