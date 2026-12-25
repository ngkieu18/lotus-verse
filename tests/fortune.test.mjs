import test from "node:test";
import assert from "node:assert/strict";
import { fortuneSticks } from "../src/features/temple/fortune/fortuneData.ts";
import { drawFortune, fortuneTiming, getFortunePhase, rattleBeats } from "../src/features/temple/fortune/fortuneRitual.ts";
import { fortuneProps, releasedStickPose } from "../src/game/environment/altar/fortuneStickMotion.ts";

test("a draw samples the configured deck once and keeps the same numbered fortune through the animation", () => {
  assert.equal(fortuneSticks.length, 10);
  assert.equal(new Set(fortuneSticks.map(fortune => fortune.id)).size, 10);
  assert.deepEqual(fortuneSticks.map(fortune => fortune.number), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  let draws = 0;
  const round = drawFortune(() => { draws++; return 0.999; });
  const phases = [null, 0, fortuneTiming.shake, fortuneTiming.fall, fortuneTiming.land, fortuneTiming.reveal, fortuneTiming.complete];
  assert.deepEqual(phases.map(getFortunePhase), ["idle", "preparing", "shaking", "stick_falling", "stick_falling", "revealing", "completed"]);
  assert.equal(round.fortune, fortuneSticks[9]);
  assert.equal(draws, 1);
  assert.ok(rattleBeats.every(beat => beat > fortuneTiming.shake && beat < fortuneTiming.fall));
  const extendedDeck = Array.from({ length: 100 }, (_, i) => ({ ...fortuneSticks[0], id: `sample-${i}`, number: i + 1 }));
  assert.equal(drawFortune(() => 0.999, extendedDeck).fortune.number, 100);
});

test("the stick clears the raised rim before moving sideways and rests flat inside the tray", () => {
  const origin = { x: -0.065, y: 0.274, z: 0 };
  const { rimHeight, tubeLift, stickLength, traySurface, trayX, trayZ } = fortuneProps;
  const emerging = releasedStickPose(fortuneTiming.fall + 0.24, origin);
  assert.equal(emerging.x, origin.x);
  assert.ok(emerging.y - stickLength / 2 > rimHeight + tubeLift);
  const turning = releasedStickPose(fortuneTiming.fall + 0.61, origin);
  assert.equal(turning.x, trayX);
  assert.ok(turning.x - stickLength / 2 > 0.151, "the turning stick stays outside the tube");
  const landed = releasedStickPose(fortuneTiming.land, origin);
  assert.ok(Math.abs(landed.y - 0.0062 - traySurface) < 1e-9);
  assert.equal(landed.rotation, -Math.PI / 2);
  assert.equal(landed.z, trayZ);
});
