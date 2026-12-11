import type { Collider } from "@/game/types/game";

export function overlapsCollider(x: number, z: number, radius: number, collider: Collider) {
  if (collider.radius !== undefined) {
    return (x - collider.position[0]) ** 2 + (z - collider.position[2]) ** 2 < (radius + collider.radius) ** 2;
  }
  const halfX = collider.size[0] / 2;
  const halfZ = collider.size[2] / 2;
  const nearestX = Math.max(collider.position[0] - halfX, Math.min(x, collider.position[0] + halfX));
  const nearestZ = Math.max(collider.position[2] - halfZ, Math.min(z, collider.position[2] + halfZ));
  return (x - nearestX) ** 2 + (z - nearestZ) ** 2 < radius ** 2;
}

export function resolveMovement(
  startX: number,
  startZ: number,
  deltaX: number,
  deltaZ: number,
  radius: number,
  colliders: readonly Collider[],
) {
  let x = startX;
  let z = startZ;
  const maxStep = Math.max(Math.abs(deltaX), Math.abs(deltaZ));
  const steps = Math.max(1, Math.ceil(maxStep / 0.1));
  const stepX = deltaX / steps;
  const stepZ = deltaZ / steps;

  for (let i = 0; i < steps; i += 1) {
    const previousX = x;
    const previousZ = z;
    const nextX = x + stepX;
    if (!colliders.some((collider) => overlapsCollider(nextX, z, radius, collider))) x = nextX;
    const nextZ = z + stepZ;
    if (!colliders.some((collider) => overlapsCollider(x, nextZ, radius, collider))) z = nextZ;
    if (x !== previousX || z !== previousZ || (stepX === 0 && stepZ === 0)) continue;

    // At the curved side of a prop, the free direction can be diagonal to both world axes.
    const round = colliders.find(c => c.radius !== undefined && overlapsCollider(nextX, nextZ, radius, c));
    if (!round) continue;
    const nx = x - round.position[0];
    const nz = z - round.position[2];
    const lengthSquared = nx * nx + nz * nz;
    if (lengthSquared === 0) continue;
    const inward = (stepX * nx + stepZ * nz) / lengthSquared;
    if (inward >= 0) continue;
    const slideX = nextX - inward * nx;
    const slideZ = nextZ - inward * nz;
    if (!colliders.some(c => overlapsCollider(slideX, slideZ, radius, c))) {
      x = slideX;
      z = slideZ;
    }
  }

  return { x, z };
}
