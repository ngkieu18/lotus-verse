"use client";

import { Lighting } from "@/game/environment/Lighting";
import { MainHall } from "@/game/environment/MainHall";
import { Altar } from "@/game/environment/Altar";
import { TempleMaterialProvider } from "@/game/materials/TempleMaterials";

export function MainHallScene({
  occupiedSeatIds = [],
  woodenFishStrikeCount = 0,
}: {
  occupiedSeatIds?: readonly string[];
  woodenFishStrikeCount?: number;
}) {
  return (
    <TempleMaterialProvider>
      <color attach="background" args={["#211c18"]} />
      <Lighting />
      <MainHall occupiedSeatIds={occupiedSeatIds} />
      <Altar woodenFishStrikeCount={woodenFishStrikeCount} />
    </TempleMaterialProvider>
  );
}
