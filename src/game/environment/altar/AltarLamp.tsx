import { altarDisplay } from '@/game/config/altar';
import { RitualModel } from './RitualModels';

export function AltarLamp({ config }: { config: (typeof altarDisplay.ritualProps.altarLamps)[number] }) {
  return <RitualModel model="altarLamp" config={config} />;
}
