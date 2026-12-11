import { altarDisplay } from '@/game/config/altar';
import { RitualModel } from './RitualModels';

export function IncenseBurner() {
  return <RitualModel model="incenseBurner" config={altarDisplay.ritualProps.incenseBurner} />;
}
