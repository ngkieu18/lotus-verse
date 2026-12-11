import { useMemo } from "react";
import { hall } from "@/game/config/hall";
import { useTempleMaterials } from "@/game/materials/TempleMaterials";
import { HallBoxes, type HallPartTransform } from "@/game/environment/HallParts";

export function HallEntrance() {
  const materials = useTempleMaterials();
  const frame = hall.doorFrame;
  const lintel = [{
    position: [0, hall.doorHeight + frame.lintelHeight / 2, frame.centerZ] as const,
    scale: [frame.lintelWidth, frame.lintelHeight, frame.depth] as const,
  }];
  const threshold = useMemo<HallPartTransform[]>(() => [
    { position: [0, 0.035, hall.length / 2 + hall.wallThickness / 2], scale: [hall.doorWidth, 0.07, 0.5] },
  ], []);
  const jambs = useMemo<HallPartTransform[]>(() => hall.doorFrameSegments.map(({ position, size }) => ({
    position,
    scale: size,
  })), []);
  const sill = useMemo<HallPartTransform[]>(() => [
    { position: [0, 0.11, hall.length / 2 + 0.75], scale: [hall.doorWidth + 1.2, 0.22, 0.68] },
    { position: [0, 0.22, hall.length / 2 + 1.35], scale: [hall.doorWidth + 0.3, 0.22, 0.56] },
  ], []);

  return <group>
    <HallBoxes items={threshold} material={materials.wood} />
    <HallBoxes items={lintel} material={materials.wood} />
    <HallBoxes items={jambs} material={materials.wood} />
    <HallBoxes items={sill} material={materials.wall} />
  </group>;
}
