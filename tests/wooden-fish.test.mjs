import test from "node:test";
import assert from "node:assert/strict";
import { autoStrikeCooldownMs, autoStrikeIntervals, canStartStrike, emptyProgress, readProgress, recordStrike, saveProgress, storageKey, strikeIntervalMs } from "../src/features/temple/wooden-fish/woodenFishService.ts";
import { advanceMalletStrike } from "../src/game/environment/altar/woodenFishMotion.ts";

test("a valid strike adds one game point and is limited by the cooldown", () => {
  assert.equal(recordStrike(emptyProgress, 1000, -Infinity, false), null);
  const first = recordStrike(emptyProgress, 1000, -Infinity, true);
  assert.deepEqual(first, { merit: 1, strikes: 1 });
  assert.equal(recordStrike(first, 1001, 1000, true), null);
  assert.deepEqual(recordStrike(first, 1000 + strikeIntervalMs, 1000, true), { merit: 2, strikes: 2 });
});

test("a strike stays pending until the mallet reaches contact and then returns to rest", () => {
  assert.equal(canStartStrike(1000, -Infinity, true, false), true);
  assert.equal(canStartStrike(1000, -Infinity, true, true), false);
  assert.deepEqual(emptyProgress, { merit: 0, strikes: 0 });
  let progress = 0;
  let contacts = 0;
  for (let frame = 0; frame < 20 && progress < 1; frame++) {
    const motion = advanceMalletStrike(progress, 0.05);
    progress = motion.progress;
    if (motion.contact) {
      contacts++;
      assert.equal(progress, 0.5);
      assert.equal(motion.swing, 1);
    }
  }
  assert.equal(contacts, 1);
  assert.equal(progress, 1);
  assert.ok(Math.abs(advanceMalletStrike(progress, 0).swing) < 1e-12);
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

test("all automatic speeds score each valid contact including x3 while preserving manual cooldown", () => {
  for (const interval of Object.values(autoStrikeIntervals)) {
    let progress = { ...emptyProgress };
    let previous = -Infinity;
    for (let strike = 0; strike < 9; strike++) {
      const now = strike * interval;
      assert.equal(canStartStrike(now, previous, true, true, autoStrikeCooldownMs), false);
      assert.equal(canStartStrike(now, previous, false, false, autoStrikeCooldownMs), false);
      assert.equal(canStartStrike(now, previous, true, false, autoStrikeCooldownMs), true);
      progress = recordStrike(progress, now, previous, true, autoStrikeCooldownMs);
      assert.ok(progress);
      previous = now;
    }
    assert.deepEqual(progress, { merit: 9, strikes: 9 });
  }
  assert.equal(canStartStrike(334, 0, true, false), false);
  assert.equal(canStartStrike(299, 0, true, false, autoStrikeCooldownMs), false);
});
