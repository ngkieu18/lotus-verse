import { IncenseRitualScene } from "@/game/environment/altar/IncenseRitualScene";
import { AltarTable } from "@/game/environment/AltarTable";
import { BuddhaStatue } from "@/game/entities/BuddhaStatue";
import { altarDisplay } from "@/game/config/altar";
import { IncenseBurner } from "@/game/environment/altar/IncenseBurner";
import { WoodenFish } from "@/game/environment/altar/WoodenFish";
import { FortuneSticks } from "@/game/environment/altar/FortuneSticks";
import { DonationBox } from "@/game/environment/altar/DonationBox";
import { LotusFlower } from "@/game/environment/altar/LotusFlower";
import { AltarLamp } from "@/game/environment/altar/AltarLamp";
import { RitualModelProvider } from "@/game/environment/altar/RitualModels";
import type { FortuneScene } from "@/features/temple/fortune/fortuneRitual";

export function Altar({ woodenFishStrikeCount = 0, onWoodenFishContact, fortuneScene }: { woodenFishStrikeCount?: number; onWoodenFishContact?: (strikeCount: number) => void; fortuneScene?: FortuneScene }) {
  return (
    <group name="Altar">
      <AltarTable />
      <BuddhaStatue />
      <RitualModelProvider>
        <group name="Altar tabletop ritual props">
          <IncenseBurner />
          <IncenseRitualScene />
          <FortuneSticks scene={fortuneScene} />
          {altarDisplay.ritualProps.lotusFlowers.map((config) => <LotusFlower key={config.id} config={config} />)}
          {altarDisplay.ritualProps.altarLamps.map((config) => <AltarLamp key={config.id} config={config} />)}
        </group>
        <WoodenFish strikeCount={woodenFishStrikeCount} onContact={onWoodenFishContact} />
      </RitualModelProvider>
      <DonationBox />
    </group>
  );
}
