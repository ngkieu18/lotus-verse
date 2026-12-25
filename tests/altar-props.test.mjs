import test from "node:test";
import assert from "node:assert/strict";
import { altarDisplay, officiantSeat } from "../src/game/config/altar.ts";
import { hall } from "../src/game/config/hall.ts";
import { Box3, Group, MeshStandardMaterial, Triangle, Vector3 } from "three";
import { buildWoodenFishMallet } from "../src/game/environment/altar/WoodenFishMalletGeometry.ts";
import { builders, prepareModel } from "../src/game/environment/altar/prepareRitualModels.ts";
import { overlapsCollider } from "../src/game/systems/collision.ts";

const ritualProps = altarDisplay.ritualProps;
const items = [
  ritualProps.incenseBurner,
  ritualProps.woodenFish,
  ritualProps.fortuneSticks,
  ritualProps.donationBox,
  ...ritualProps.lotusFlowers,
  ...ritualProps.altarLamps,
];
const tabletopItems = [
  ritualProps.incenseBurner,
  ritualProps.fortuneSticks,
  ...ritualProps.lotusFlowers,
  ...ritualProps.altarLamps,
];

test("Gemini meshes fit the actual display envelopes and retain the repeated lotus heads", () => {
  // A material per source slot allows CPU-only testing of the same material batching as R3F.
  const materials = new Proxy({}, { get: (slots, key) => slots[key] ??= new MeshStandardMaterial() });
  const placements = {
    incenseBurner: ritualProps.incenseBurner, woodenFish: ritualProps.woodenFish,
    altarLamp: ritualProps.altarLamps[0], lotusFlower: ritualProps.lotusFlowers[0],
  };
  for (const [key, config] of Object.entries(placements)) {
    const root = builders[key](materials);
    if (key === "altarLamp") {
      let count = 0;
      root.traverse(o => { if (o.material === materials.lampLotusPetal) count++; });
      assert.equal(count, 17);
    }
    const parts = prepareModel(root, config);
    assert.equal(parts.length, new Set(parts.map(p => p.material)).size);
    const bounds = new Box3();
    for (const { geometry } of parts) bounds.union(geometry.boundingBox);
    const size = bounds.getSize(new Vector3());
    if (key === "lotusFlower") {
      assert.ok(Math.abs(size.y - 1.2) < 1e-5);
      assert.ok(size.y > altarDisplay.buddha.targetHeight / 3);
    }
    assert.ok(Math.abs(bounds.min.y) < 1e-6 && size.y > 0.9 * config.height);
    assert.ok(size.y <= config.height + 1e-6);
    for (const [axis, limit] of [["x", config.footprint[0]], ["z", config.footprint[1]]]) {
      assert.ok(bounds.min[axis] >= -limit / 2 - 1e-6 && bounds.max[axis] <= limit / 2 + 1e-6);
    }
    if (key === "woodenFish") {
      const base = hall.colliders.find(c => c.id === config.id);
      assert.ok(Math.abs(base.radius - bounds.max.z) < 0.002);
      const altarFront = altarDisplay.table.position[2] + altarDisplay.table.size[2] / 2;
      assert.ok(Math.abs(config.position[2] + bounds.min.z - altarFront - 0.2) < 0.003,
        "the actual pedestal edge is twenty centimeters in front of the altar");
      assert.ok(overlapsCollider(config.position[0], config.position[2], 0.3, base));
      assert.equal(overlapsCollider(config.position[0] + 0.4, config.position[2] + 0.4, 0.01, base), false);
    }
    for (const { geometry } of parts) geometry.dispose();
  }
});

test("rotated mallet rests on the floor beside the fish without touching nearby objects", () => {
  const materials = new Proxy({}, { get: (slots, key) => slots[key] ??= new MeshStandardMaterial() });
  const fish = builders.woodenFish(materials);
  assert.equal(fish.getObjectByName("wooden-fish-mallet"), undefined);
  const mallet = buildWoodenFishMallet(materials);
  const localBounds = new Box3().setFromObject(mallet, true);
  assert.ok(Math.abs(localBounds.min.y + 0.02) < 1e-6, "pivot is two centimeters from the grip end");
  assert.ok(Math.abs(localBounds.getSize(new Vector3()).y - 0.598) < 1e-6);
  const config = ritualProps.woodenFish;
  const pose = config.mallet;
  const parent = new Group();
  parent.position.fromArray(config.position);
  parent.add(mallet);
  mallet.position.fromArray(pose.position);
  mallet.rotation.set(...pose.rotation);
  parent.updateMatrixWorld(true);
  const before = new Box3().setFromObject(parent, true);
  parent.position.y += 0.002 - before.min.y;
  parent.updateMatrixWorld(true);
  const after = new Box3().setFromObject(parent, true);
  assert.ok(Math.abs(after.min.y - 0.002) < 1e-8);
  assert.ok(Math.abs(parent.position.y - 0.066) < 1e-5);
  const pedestalRight = config.position[0] + hall.colliders.find(c => c.id === config.id).radius;
  assert.ok(after.min.x - pedestalRight >= 0.03 && after.min.x - pedestalRight <= 0.06);
  assert.ok(after.max.z < officiantSeat.position[2] - 0.55);
  assert.ok(after.min.z > hall.altar.position[2] + hall.altar.depth / 2);
  const prepared = prepareModel(buildWoodenFishMallet(materials));
  const preparedBounds = new Box3();
  prepared.forEach(part => preparedBounds.union(part.geometry.boundingBox));
  assert.ok(Math.abs(preparedBounds.min.y - localBounds.min.y) < 1e-6, "batching preserves the grip pivot");
  prepared.forEach(part => part.geometry.dispose());
  for (const root of [fish, mallet]) root.traverse(mesh => { if (mesh.isMesh) mesh.geometry.dispose(); });
  Object.values(materials).forEach(material => material.dispose());
});

test("the mallet head approaches the carved body within three centimeters at impact", () => {
  const materials = new Proxy({}, { get: (slots, key) => slots[key] ??= new MeshStandardMaterial() });
  const config = ritualProps.woodenFish;
  const fish = builders.woodenFish(materials);
  fish.updateMatrixWorld(true);
  const rawSize = new Box3().setFromObject(fish, true).getSize(new Vector3());
  const scale = Math.min(config.footprint[0] / rawSize.x, config.height / rawSize.y, config.footprint[1] / rawSize.z);
  const body = fish.getObjectByName("wooden-fish-body").children.find(child => child.isMesh);
  const positions = body.geometry.attributes.position;
  const indices = body.geometry.index;
  const surface = [];
  for (let i = 0; i < indices.count; i += 3) {
    surface.push(new Triangle(...[0, 1, 2].map(offset =>
      new Vector3().fromBufferAttribute(positions, indices.getX(i + offset)).applyMatrix4(body.matrixWorld).multiplyScalar(scale))));
  }

  const mallet = buildWoodenFishMallet(materials);
  const pivot = new Group();
  pivot.add(mallet);
  mallet.position.fromArray(config.mallet.position);
  mallet.rotation.set(...config.mallet.rotation);
  pivot.updateMatrixWorld(true);
  const restingBounds = new Box3().setFromObject(pivot, true);
  pivot.position.set(-config.mallet.swing.reach, 0.002 - restingBounds.min.y + config.mallet.swing.lift, 0);
  pivot.rotation.z = config.mallet.swing.turn;
  pivot.updateMatrixWorld(true);

  const head = mallet.children.at(-1);
  const headPositions = head.geometry.attributes.position;
  const closest = new Vector3();
  let distance = Infinity;
  for (let i = 0; i < headPositions.count; i++) {
    const point = new Vector3().fromBufferAttribute(headPositions, i).applyMatrix4(head.matrixWorld);
    for (const triangle of surface) {
      triangle.closestPointToPoint(point, closest);
      distance = Math.min(distance, point.distanceTo(closest));
    }
  }
  assert.ok(distance >= 0.01 && distance <= 0.03, `impact clearance is ${distance} m`);

  for (const root of [fish, mallet]) root.traverse(mesh => { if (mesh.isMesh) mesh.geometry.dispose(); });
  Object.values(materials).forEach(material => material.dispose());
});

test("ritual props use stable unique IDs and the requested item counts", () => {
  const ids = items.map((item) => item.id);
  assert.equal(items.length, 8);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ritualProps.incenseBurner.incenseCount, 3);
  assert.equal(ritualProps.fortuneSticks.stickCount, 10);
  assert.equal(ritualProps.lotusFlowers.length, 2);
  assert.equal(ritualProps.altarLamps.length, 2);
});

test("tabletop props fit beside the Buddha without overlapping one another", () => {
  const tabletop = altarDisplay.table.tabletop;
  const tabletopMinX = tabletop.position[0] - tabletop.size[0] / 2;
  const tabletopMaxX = tabletop.position[0] + tabletop.size[0] / 2;
  const tabletopMinZ = tabletop.position[2] - tabletop.size[2] / 2;
  const tabletopMaxZ = tabletop.position[2] + tabletop.size[2] / 2;

  for (const item of tabletopItems) {
    const [x, y, z] = item.position;
    const [width, depth] = item.footprint;
    assert.equal(y, tabletop.position[1] + tabletop.size[1] / 2, `${item.id} rests on the tabletop`);
    assert.ok(x - width / 2 >= tabletopMinX && x + width / 2 <= tabletopMaxX, `${item.id} fits tabletop width`);
    assert.ok(z - depth / 2 >= tabletopMinZ && z + depth / 2 <= tabletopMaxZ, `${item.id} fits tabletop depth`);
  }

  const [buddhaX, , buddhaZ] = altarDisplay.buddha.position;
  const [buddhaWidth, buddhaDepth] = altarDisplay.buddha.maxFootprint;
  const buddhaMinX = buddhaX - buddhaWidth / 2;
  const buddhaMaxX = buddhaX + buddhaWidth / 2;
  const buddhaMinZ = buddhaZ - buddhaDepth / 2;
  const buddhaMaxZ = buddhaZ + buddhaDepth / 2;

  for (const item of tabletopItems) {
    const [x, , z] = item.position;
    const [width, depth] = item.footprint;
    const overlapsBuddha = x - width / 2 < buddhaMaxX
      && x + width / 2 > buddhaMinX
      && z - depth / 2 < buddhaMaxZ
      && z + depth / 2 > buddhaMinZ;
    assert.equal(overlapsBuddha, false, `${item.id} clears the Buddha's configured max footprint`);
  }

  for (let first = 0; first < tabletopItems.length; first += 1) {
    for (let second = first + 1; second < tabletopItems.length; second += 1) {
      const a = tabletopItems[first];
      const b = tabletopItems[second];
      const [ax, , az] = a.position;
      const [aw, ad] = a.footprint;
      const [bx, , bz] = b.position;
      const [bw, bd] = b.footprint;
      const overlapX = ax - aw / 2 < bx + bw / 2 && ax + aw / 2 > bx - bw / 2;
      const overlapZ = az - ad / 2 < bz + bd / 2 && az + ad / 2 > bz - bd / 2;
      assert.equal(overlapX && overlapZ, false, `${a.id} does not overlap ${b.id}`);
    }
  }
});

test("floor props stay grounded outside the main aisle, with the donation box at the front left", () => {
  const donationBox = ritualProps.donationBox;
  const woodenFish = ritualProps.woodenFish;
  const altarLeftEdge = -altarDisplay.table.size[0] / 2;
  const aisleHalfWidth = hall.centerAisleWidth / 2;
  const altarFrontEdgeZ = altarDisplay.table.position[2] + altarDisplay.table.size[2] / 2;

  assert.equal(donationBox.position[1], 0);
  const boxGap = donationBox.position[2] - donationBox.size[2] / 2 - altarFrontEdgeZ;
  assert.ok(boxGap > 0 && boxGap < 0.25);
  assert.ok(Math.abs(donationBox.position[0] - altarLeftEdge) <= donationBox.size[0] / 2);
  assert.ok(donationBox.position[0] + donationBox.footprint[0] / 2 < -aisleHalfWidth);
  assert.ok(donationBox.size[1] >= 0.85, "donation box is full floor-standing size");

  assert.equal(woodenFish.position[1], 0);
  assert.ok(woodenFish.position[2] > altarFrontEdgeZ, "wooden fish stands before the altar toward the entrance");
  assert.ok(woodenFish.position[0] - woodenFish.footprint[0] / 2 > aisleHalfWidth, "its platform stays on the right outside the central aisle");
  assert.ok(woodenFish.platformHeight > 0);
});


test("incense smoke anchors match the rotated stick tips and survive model fitting", async () => {
  const { INCENSE_STICKS } = await import("../src/features/temple/incense/incenseRitual.ts");
  const materials = new Proxy({}, { get: (slots, key) => slots[key] ??= new MeshStandardMaterial() });
  const root = builders.incenseBurner(materials);
  root.updateMatrixWorld(true);
  const tips = [];
  const owned = new Set(Object.values(materials));
  root.traverse(mesh => {
    if (mesh.isMesh) owned.add(mesh.material);
    if (mesh.material?.name === "incense-tip-ash") tips.push(mesh.getWorldPosition(new Vector3()));
  });
  assert.equal(tips.length, 3);
  tips.forEach((tip, i) => assert.ok(tip.distanceTo(new Vector3(...INCENSE_STICKS[i].tipLocal)) < 1e-9));
  const parts = prepareModel(root, ritualProps.incenseBurner);
  const ash = parts.find(part => part.material.name === "incense-tip-ash");
  for (const tip of tips) assert.ok(ash.geometry.boundingBox.containsPoint(tip.applyMatrix4(ash.fit)));
  parts.forEach(part => part.geometry.dispose());
  owned.forEach(material => material.dispose());
});

test("incense rejects duplicate, skipped and late phase callbacks after cancellation", async () => {
  const { advanceIncensePhase } = await import("../src/features/temple/incense/incenseRitual.ts");
  assert.equal(advanceIncensePhase("lighting", "bowing"), "bowing");
  assert.equal(advanceIncensePhase("bowing", "planting"), "planting");
  assert.equal(advanceIncensePhase("planting", "lit"), "lit");
  assert.equal(advanceIncensePhase("lighting", "lit"), "lighting");
  assert.equal(advanceIncensePhase("bowing", "bowing"), "bowing");
  assert.equal(advanceIncensePhase("idle", "bowing"), "idle");
  assert.equal(advanceIncensePhase("lit", "lighting"), "lit");
});
