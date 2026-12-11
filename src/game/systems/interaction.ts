import type { Interactable } from "@/game/types/game";

export function findInteractable(x: number, y: number, z: number, items: readonly Interactable[]) {
  return items.filter((item) => {
    if (!item.enabled) return false;
    const [cx, cy, cz] = item.zone.center;
    const [sx, sy, sz] = item.zone.size;
    const insideZone = Math.abs(x - cx) <= sx / 2
      && Math.abs(y - cy) <= sy / 2
      && Math.abs(z - cz) <= sz / 2;
    const [px, py, pz] = item.position;
    const inRange = Math.hypot(x - px, y - py, z - pz) <= item.range;
    return insideZone && inRange;
  }).sort((a, b) => {
    const distanceA = Math.hypot(x - a.position[0], y - a.position[1], z - a.position[2]);
    const distanceB = Math.hypot(x - b.position[0], y - b.position[1], z - b.position[2]);
    return distanceA - distanceB;
  })[0] ?? null;
}
