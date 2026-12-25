import { altarDisplay } from '@/game/config/altar';
import { RitualModel } from './RitualModels';
import { WoodenFishMallet } from './WoodenFishMallet';

export function WoodenFish({ strikeCount = 0, onContact }: { strikeCount?: number; onContact?: (strikeCount: number) => void }) {
  return <>
    <RitualModel model="woodenFish" config={altarDisplay.ritualProps.woodenFish} />
    <WoodenFishMallet strikeCount={strikeCount} onContact={onContact} />
  </>;
}
