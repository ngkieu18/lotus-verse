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

export function Altar({ woodenFishStrikeCount = 0 }: { woodenFishStrikeCount?: number }) {
  return (
    <group name="Altar">
      <AltarTable />
      <BuddhaStatue />
      <RitualModelProvider>
        <group name="Altar tabletop ritual props">
          <IncenseBurner />
          <FortuneSticks />
          {altarDisplay.ritualProps.lotusFlowers.map((config) => <LotusFlower key={config.id} config={config} />)}
          {altarDisplay.ritualProps.altarLamps.map((config) => <AltarLamp key={config.id} config={config} />)}
        </group>
        <WoodenFish strikeCount={woodenFishStrikeCount} />
      </RitualModelProvider>
      <DonationBox />
    </group>
  );
}
