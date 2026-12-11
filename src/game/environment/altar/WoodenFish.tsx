import { altarDisplay } from '@/game/config/altar';
import { RitualModel } from './RitualModels';
import { WoodenFishMallet } from './WoodenFishMallet';

export function WoodenFish({ strikeCount = 0 }: { strikeCount?: number }) {
  return <>
    <RitualModel model="woodenFish" config={altarDisplay.ritualProps.woodenFish} />
    <WoodenFishMallet strikeCount={strikeCount} />
  </>;
}
