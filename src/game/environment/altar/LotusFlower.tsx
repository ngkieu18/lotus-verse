import { altarDisplay } from '@/game/config/altar';
import { RitualModel } from './RitualModels';

export function LotusFlower({ config }: { config: (typeof altarDisplay.ritualProps.lotusFlowers)[number] }) {
  return <RitualModel model="lotusFlower" config={config} />;
}
