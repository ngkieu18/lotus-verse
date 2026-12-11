import { MeditationSeats } from "@/game/entities/MeditationSeat";
import { HallEntrance } from "@/game/environment/HallEntrance";
import { HallRoof } from "@/game/environment/HallRoof";
import { HallWalls } from "@/game/environment/HallWalls";

export function MainHall({
  occupiedSeatIds = [],
}: {
  occupiedSeatIds?: readonly string[];
}) {
  return (
    <group name="Main hall">
      <HallWalls />
      <HallRoof />
      <HallEntrance />
      <MeditationSeats occupiedSeatIds={occupiedSeatIds} />
    </group>
  );
}
