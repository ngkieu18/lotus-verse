import test from "node:test";
import assert from "node:assert/strict";
import { hall } from "../src/game/config/hall.ts";
import { playerConfig } from "../src/game/config/player.ts";
import { calculateMovementDelta } from "../src/game/systems/movement.ts";
import { overlapsCollider, resolveMovement } from "../src/game/systems/collision.ts";
import { findInteractable } from "../src/game/systems/interaction.ts";
import { meditationSeatLayout } from "../src/game/config/seats.ts";

const closeTo = (actual, expected, epsilon = 1e-8) => assert.ok(Math.abs(actual - expected) <= epsilon, `${actual} != ${expected}`);

test("movement follows camera yaw, scales by time and keeps diagonal speed normalized", () => {
  const forward = calculateMovementDelta(1, 0, 0, 2, 1);
  closeTo(forward.x, 0);
  closeTo(forward.z, -2);
  const rotated = calculateMovementDelta(1, 0, Math.PI / 2, 2, 1);
  closeTo(rotated.x, -2);
  closeTo(rotated.z, 0);
  const diagonal = calculateMovementDelta(1, 1, 0, 4, 0.5);
  closeTo(Math.hypot(diagonal.x, diagonal.z), 2);
  const walkStep = calculateMovementDelta(1, 0, 0, 2, 1 / 60);
  const runStep = calculateMovementDelta(1, 0, 0, 4, 1 / 60);
  closeTo(Math.hypot(runStep.x, runStep.z) / Math.hypot(walkStep.x, walkStep.z), 2);
});

test("spawn is clear and collision prevents wall tunneling while allowing tangential slide", () => {
  const { x, z } = hall.spawn;
  closeTo(x, 0);
  closeTo(hall.length / 2 - z, 1);
  closeTo(hall.spawn.facing, 0);
  const firstStep = resolveMovement(x, z, 0, -0.5, playerConfig.radius, hall.colliders);
  closeTo(firstStep.z, z - 0.5);
  assert.equal(hall.colliders.some((collider) => overlapsCollider(x, z, 0.3, collider)), false);
  const wall = [{ id: "wall", position: [1, 0, 0], size: [0.4, 4, 8] }];
  const blocked = resolveMovement(0, 0, 8, 0, 0.3, wall);
  assert.ok(blocked.x < 0.71);
  const slide = resolveMovement(0, 0, 3, 2, 0.3, wall);
  assert.ok(slide.x < 0.71);
  assert.ok(slide.z > 1.9);
});

test("former column locations have no column colliders and remain traversable where altar does not block", () => {
  assert.equal(hall.colliders.some((collider) => collider.id.startsWith("column-")), false);
  const formerColumnXs = [-6.8, -2.4, 2.4, 6.8];
  const formerColumnZs = [-8, 0, 8];
  const clearCenters = formerColumnXs.flatMap((x) => formerColumnZs.map((z) => [x, z]))
    .filter(([x, z]) => !hall.colliders.some((collider) => collider.id === "altar" && overlapsCollider(x, z, 0.3, collider)));

  assert.equal(clearCenters.length, 10, "only two old locations overlap the altar collider");
  clearCenters.forEach(([x, z]) => {
    assert.equal(hall.colliders.some((collider) => overlapsCollider(x, z, 0.3, collider)), false);
    const crossed = resolveMovement(x - 0.4, z, 0.8, 0, 0.3, hall.colliders);
    closeTo(crossed.x, x + 0.4);
    closeTo(crossed.z, z);
  });
});

test("walking into the side of the wooden fish slides around its pedestal", () => {
  const fish = hall.colliders.find(c => c.id === "wooden-fish");
  const [x, , z] = fish.position;
  for (const fps of [12, 60]) {
    let position = { x: x - 0.35, z: z + 1.35 };
    for (let frame = 0; frame < fps * 2; frame++) {
      position = resolveMovement(position.x, position.z, 0, -1 / fps, playerConfig.radius, hall.colliders);
      assert.ok(!overlapsCollider(position.x, position.z, playerConfig.radius, fish));
    }
    assert.ok(position.z < z - 0.1, "the player can continue past the side of the pedestal");
  }
});

test("the player can pass in front of the wooden fish in both directions", () => {
  const fish = hall.colliders.find(c => c.id === "wooden-fish");
  const [x, , z] = fish.position;
  const pathZ = z + fish.radius + playerConfig.radius + 0.05;
  for (const direction of [-1, 1]) {
    const start = x - direction * 1.2;
    const end = resolveMovement(start, pathZ, direction * 2.4, 0, playerConfig.radius, hall.colliders);
    closeTo(end.x, start + direction * 2.4);
    closeTo(end.z, pathZ);
  }
});

test("expanded altar collider matches its footprint and leaves the approach and meditation seats clear", () => {
  const altar = hall.colliders.find((collider) => collider.id === "altar");
  assert.ok(altar);
  assert.equal(altar.size[0], hall.altar.width);
  assert.equal(altar.size[2], hall.altar.depth);
  assert.equal(hall.altar.depth, 4);
  assert.equal(meditationSeatLayout.length, 20);
  assert.equal(meditationSeatLayout.some((seat) => overlapsCollider(seat.position[0], seat.position[2], 0.55, altar)), false);

  const altarPrompt = {
    id: "main-altar",
    type: "altar",
    label: "Hành lễ tại bàn Tam Bảo",
    position: hall.interactionZone.center,
    zone: hall.interactionZone,
    range: 2.6,
    enabled: true,
  };
  const clearApproachZ = -6.35;
  assert.equal(overlapsCollider(0, clearApproachZ, 0.3, altar), false);
  assert.equal(findInteractable(0, 0, clearApproachZ, [altarPrompt])?.id, "main-altar");
});

test("front wall collider opening and entrance frame share the configured four-meter door", () => {
  const [leftWall, rightWall] = hall.frontWallSegments;
  const leftOpeningEdge = leftWall.position[0] + leftWall.size[0] / 2;
  const rightOpeningEdge = rightWall.position[0] - rightWall.size[0] / 2;
  closeTo(rightOpeningEdge - leftOpeningEdge, hall.doorWidth);
  closeTo(leftWall.position[2], hall.frontWallZ);
  closeTo(rightWall.position[2], hall.frontWallZ);
  closeTo(leftWall.size[2], hall.wallThickness);
  closeTo(rightWall.size[2], hall.wallThickness);

  const [leftJamb, rightJamb] = hall.doorFrameSegments;
  const leftFrameInnerEdge = leftJamb.position[0] + leftJamb.size[0] / 2;
  const rightFrameInnerEdge = rightJamb.position[0] - rightJamb.size[0] / 2;
  closeTo(rightFrameInnerEdge - leftFrameInnerEdge, hall.doorWidth);
  const leftWallFrontZ = leftWall.position[2] + leftWall.size[2] / 2;
  const rightWallFrontZ = rightWall.position[2] + rightWall.size[2] / 2;
  const leftJambBackZ = leftJamb.position[2] - leftJamb.size[2] / 2;
  const rightJambBackZ = rightJamb.position[2] - rightJamb.size[2] / 2;
  closeTo(leftJambBackZ, leftWallFrontZ);
  closeTo(rightJambBackZ, rightWallFrontZ);
  assert.equal(hall.doorFrame.lintelWidth, hall.doorWidth);
  assert.equal(hall.doorFrame.lintelHeight, 0.32);
  assert.equal(leftJamb.position[2], rightJamb.position[2]);
  assert.ok(hall.colliders.includes(leftJamb));
  assert.ok(hall.colliders.includes(rightJamb));
  assert.ok(hall.colliders.includes(leftWall));
  assert.ok(hall.colliders.includes(rightWall));

  assert.equal(overlapsCollider(-2.15, hall.frontWallZ, 0.3, leftWall), true);
  assert.equal(overlapsCollider(2.15, hall.frontWallZ, 0.3, rightWall), true);
  assert.equal(overlapsCollider(-1.8, hall.doorFrame.centerZ, 0.3, leftJamb), true);
  assert.equal(overlapsCollider(1.8, hall.doorFrame.centerZ, 0.3, rightJamb), true);
  assert.equal(overlapsCollider(0, hall.frontWallZ, 0.3, leftWall), false);
  assert.equal(overlapsCollider(0, hall.frontWallZ, 0.3, rightWall), false);

  const leftApproach = resolveMovement(-3, 11, 0.9, 2, 0.3, hall.colliders);
  const rightApproach = resolveMovement(3, 11, -0.9, 2, 0.3, hall.colliders);
  assert.ok(leftApproach.z < hall.frontWallZ);
  assert.ok(rightApproach.z < hall.frontWallZ);
});

test("interaction respects eligibility, range and selects the nearest valid target", () => {
  const target = (id, x, enabled = true) => ({
    id,
    type: "meditation-seat",
    label: id,
    position: [x, 0, 0],
    zone: { center: [x, 0, 0], size: [2, 2, 2] },
    range: 1.1,
    enabled,
  });
  const result = findInteractable(0.2, 0, 0, [target("far", 0.9), target("nearest", 0), target("disabled", 0.1, false)]);
  assert.equal(result?.id, "nearest");
  assert.equal(findInteractable(20, 0, 20, [target("outside", 0)]), null);
});
