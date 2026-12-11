import { meditationSeatLayout } from "../config/seats.ts";
import { officiantSeat } from "../config/altar.ts";
import type { Collider, Interactable, MeditationSeat } from "../types/game.ts";
import { overlapsCollider } from "./collision.ts";

export function createMeditationSeats(layout: readonly Omit<MeditationSeat, "occupiedBy">[] = meditationSeatLayout): MeditationSeat[] {
  return layout.map(seat => ({ ...seat, occupiedBy: null }));
}

export function getAvailableSeatInteractions(seats: readonly MeditationSeat[]): Interactable[] {
  return seats.filter((seat) => seat.occupiedBy === null || seat.id === officiantSeat.id).map((seat) => ({
    id: seat.id,
    type: "meditation-seat",
    label: seat.occupiedBy !== null ? "Thảm gõ mõ đang được sử dụng" : seat.label ?? "Ngồi thiền",
    position: seat.position,
    zone: { center: seat.position, size: [seat.interactionRange * 2, 2, seat.interactionRange * 2] },
    range: seat.interactionRange,
    enabled: true,
  }));
}

export function claimSeat(seats: MeditationSeat[], seatId: string, playerId: string): MeditationSeat | null {
  const seat = seats.find((candidate) => candidate.id === seatId);
  if (!seat || seat.occupiedBy !== null || seats.some(candidate => candidate.occupiedBy === playerId)) return null;
  seat.occupiedBy = playerId;
  return seat;
}

export function releaseSeat(seats: MeditationSeat[], seatId: string, playerId: string): boolean {
  const seat = seats.find((candidate) => candidate.id === seatId);
  if (!seat || seat.occupiedBy !== playerId) return false;
  seat.occupiedBy = null;
  return true;
}

export function findStandingPosition(
  seat: MeditationSeat,
  radius: number,
  colliders: readonly Collider[],
  bounds = { minX: -7.45, maxX: 7.45, minZ: -11.45, maxZ: 11.25 },
) {
  const [x, , z] = seat.position;
  const distance = radius + 0.38;
  const candidates = [
    [x - distance, z], [x + distance, z], [x, z + distance], [x - distance, z - distance],
    [x + distance, z - distance], [x, z - distance], [x - distance, z + distance], [x + distance, z + distance],
  ];
  return candidates.find(([candidateX, candidateZ]) => candidateX >= bounds.minX + radius
    && candidateX <= bounds.maxX - radius
    && candidateZ >= bounds.minZ + radius
    && candidateZ <= bounds.maxZ - radius
    && !colliders.some((collider) => overlapsCollider(candidateX, candidateZ, radius, collider))) ?? null;
}
