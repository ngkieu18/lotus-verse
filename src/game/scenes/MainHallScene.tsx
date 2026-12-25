"use client";

import { Lighting } from "@/game/environment/Lighting";
import { MainHall } from "@/game/environment/MainHall";
import { Altar } from "@/game/environment/Altar";
import { TempleMaterialProvider } from "@/game/materials/TempleMaterials";
import type { FortuneScene } from "@/features/temple/fortune/fortuneRitual";

export function MainHallScene({
  occupiedSeatIds = [],
  woodenFishStrikeCount = 0,
  onWoodenFishContact,
  fortuneScene,
}: {
  occupiedSeatIds?: readonly string[];
  woodenFishStrikeCount?: number;
  onWoodenFishContact?: (strikeCount: number) => void;
  fortuneScene?: FortuneScene;
}) {
  return (
    <TempleMaterialProvider>
      <color attach="background" args={["#211c18"]} />
      <Lighting />
      <MainHall occupiedSeatIds={occupiedSeatIds} />
      <Altar woodenFishStrikeCount={woodenFishStrikeCount} onWoodenFishContact={onWoodenFishContact} fortuneScene={fortuneScene} />
    </TempleMaterialProvider>
  );
}
