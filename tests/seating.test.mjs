import test from "node:test";
import assert from "node:assert/strict";
import { meditationSeatLayout, templeSeatLayout } from "../src/game/config/seats.ts";
import { altarDisplay, fortuneStation, officiantSeat } from "../src/game/config/altar.ts";
import { hall } from "../src/game/config/hall.ts";
import { playerConfig } from "../src/game/config/player.ts";
import { overlapsCollider } from "../src/game/systems/collision.ts";
import { claimSeat, createMeditationSeats, findStandingPosition, getAvailableSeatInteractions, releaseSeat } from "../src/game/systems/seating.ts";
import { findInteractable } from "../src/game/systems/interaction.ts";

test("creates exactly twenty stable unique seats from the rendered layout", () => {
  const seats = createMeditationSeats();
  assert.equal(seats.length, 20);
  assert.equal(new Set(seats.map((seat) => seat.id)).size, 20);
  assert.deepEqual(seats.map(({ id, position, rotation }) => ({ id, position, rotation })), meditationSeatLayout.map(({ id, position, rotation }) => ({ id, position, rotation })));
  assert.ok(seats.every((seat) => seat.occupiedBy === null));
});

test("claims once and only the owning player can release a seat", () => {
  const seats = createMeditationSeats();
  const seatId = seats[0].id;
  assert.equal(claimSeat(seats, seatId, "player-a")?.occupiedBy, "player-a");
  assert.equal(claimSeat(seats, seats[1].id, "player-a"), null);
  assert.equal(claimSeat(seats, seatId, "player-b"), null);
  assert.equal(getAvailableSeatInteractions(seats).some((item) => item.id === seatId), false);
  assert.equal(releaseSeat(seats, seatId, "player-b"), false);
  assert.equal(releaseSeat(seats, seatId, "player-a"), true);
  assert.equal(getAvailableSeatInteractions(seats).some((item) => item.id === seatId), true);
});

test("officiant mat reuses the twenty-seat system and refuses another occupant", () => {
  const seats = createMeditationSeats(templeSeatLayout);
  const prompt = getAvailableSeatInteractions(seats).find(item => item.id === officiantSeat.id);
  assert.equal(prompt?.label, "Ngồi gõ mõ");
  assert.equal(claimSeat(seats, officiantSeat.id, "other-player")?.occupiedBy, "other-player");
  assert.equal(claimSeat(seats, officiantSeat.id, "local-player"), null);
  assert.equal(getAvailableSeatInteractions(seats).find(item => item.id === officiantSeat.id)?.label, "Vị trí gõ mõ đang có người sử dụng.");
  assert.ok(meditationSeatLayout.every(seat => seats.find(candidate => candidate.id === seat.id)?.occupiedBy === null));
  assert.equal(releaseSeat(seats, officiantSeat.id, "other-player"), true);
  assert.equal(claimSeat(seats, officiantSeat.id, "local-player")?.occupiedBy, "local-player");
});

test("the separate officiant cushion faces the fish and supports sitting and standing", () => {
  const seats = createMeditationSeats(templeSeatLayout);
  assert.equal(new Set(seats.map(seat => seat.id)).size, 22);
  const [x, , z] = officiantSeat.position;
  const [fishX, , fishZ] = altarDisplay.ritualProps.woodenFish.position;
  assert.equal(x, fishX);
  assert.ok(z > fishZ && z - fishZ <= 1.05);
  assert.equal(officiantSeat.rotation, 0);
  assert.ok(hall.colliders.every(c => !overlapsCollider(x, z, 0.55, c)));
  const altar = { id: "main-altar", position: hall.interactionZone.center, zone: hall.interactionZone, range: 2.6, enabled: true };
  const nearby = findInteractable(x, 0, z + 0.25, [altar, ...getAvailableSeatInteractions(seats)]);
  assert.equal(nearby?.id, officiantSeat.id);
  assert.equal(nearby.label, officiantSeat.label);
  const claimed = claimSeat(seats, nearby.id, "local-player");
  assert.ok(claimed);
  assert.ok(findStandingPosition(claimed, playerConfig.radius, hall.colliders));
  assert.ok(releaseSeat(seats, nearby.id, "local-player"));
});

test("the fortune station is reachable, exclusive and separate from meditation and wooden fish", () => {
  const seats = createMeditationSeats(templeSeatLayout);
  const [x, y, z] = fortuneStation.position;
  assert.ok(hall.colliders.every(c => !overlapsCollider(x, z, playerConfig.radius, c)));
  assert.ok(x + playerConfig.radius < -hall.centerAisleWidth / 2);
  const altar = { id: "main-altar", position: hall.interactionZone.center, zone: hall.interactionZone, range: 2.6, enabled: true };
  const nearby = () => findInteractable(x, y, z + 0.2, [altar, ...getAvailableSeatInteractions(seats)]);
  assert.equal(nearby()?.id, fortuneStation.id);
  assert.ok(claimSeat(seats, fortuneStation.id, "visitor"));
  assert.equal(claimSeat(seats, fortuneStation.id, "local-player"), null);
  assert.equal(nearby()?.label, fortuneStation.occupiedLabel);
  assert.ok(claimSeat(seats, officiantSeat.id, "local-player"));
  assert.ok(releaseSeat(seats, fortuneStation.id, "visitor"));
  assert.equal(nearby()?.label, fortuneStation.label);
});

test("selects the nearest eligible seat and ignores occupied or out-of-range targets", () => {
  const seats = createMeditationSeats();
  const items = getAvailableSeatInteractions(seats);
  const closest = findInteractable(seats[0].position[0], 0, seats[0].position[2], items);
  assert.equal(closest?.id, seats[0].id);
  claimSeat(seats, seats[0].id, "player-a");
  assert.notEqual(findInteractable(seats[0].position[0], 0, seats[0].position[2], getAvailableSeatInteractions(seats))?.id, seats[0].id);
  assert.equal(findInteractable(100, 0, 100, getAvailableSeatInteractions(seats)), null);
});

test("finds a collision-free standing point and fails safely when every exit is blocked", () => {
  const seat = createMeditationSeats()[0];
  const point = findStandingPosition(seat, 0.3, []);
  assert.ok(point);
  assert.ok(Math.hypot(point[0] - seat.position[0], point[1] - seat.position[2]) >= 0.67);

  const blocked = [-1, 0, 1].flatMap((x) => [-1, 0, 1].map((z) => ({
    id: `${x}-${z}`,
    position: [seat.position[0] + x * 0.75, 1, seat.position[2] + z * 0.75],
    size: [0.72, 2, 0.72],
  })));
  assert.equal(findStandingPosition(seat, 0.3, blocked), null);
});
