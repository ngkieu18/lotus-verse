import { MainHallScene } from "@/game/scenes/MainHallScene";
import { Player } from "@/game/entities/Player";
import type { Interactable, RitualSeatCommand } from "@/game/types/game";
import type { RefObject } from "react";

type Props = {
  locked: boolean;
  seated: boolean;
  occupiedSeatIds: readonly string[];
  woodenFishStrikeCount: number;
  ritualSeatCommand: RefObject<RitualSeatCommand | null>;
  onRitualSeatResult: (kind: RitualSeatCommand["kind"], success: boolean) => void;
  onNearbyChange: (item: Interactable | null) => void;
  onAltarInteract: () => void;
  onSeatedChange: (seatId: string | null) => void;
};

export function GameWorld({ locked, seated, occupiedSeatIds, woodenFishStrikeCount, ritualSeatCommand, onRitualSeatResult, onNearbyChange, onAltarInteract, onSeatedChange }: Props) {
  return <>
    <MainHallScene occupiedSeatIds={occupiedSeatIds} woodenFishStrikeCount={woodenFishStrikeCount} />
    <group>
      <Player locked={locked} seated={seated} ritualSeatCommand={ritualSeatCommand} onRitualSeatResult={onRitualSeatResult} onNearbyChange={onNearbyChange} onAltarInteract={onAltarInteract} onSeatedChange={onSeatedChange} />
    </group>
  </>;
}
