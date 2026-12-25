import { MainHallScene } from "@/game/scenes/MainHallScene";
import { Player } from "@/game/entities/Player";
import type { Interactable, RitualAction, RitualSeatCommand } from "@/game/types/game";
import type { RefObject } from "react";
import type { FortuneScene } from "@/features/temple/fortune/fortuneRitual";

type Props = {
  locked: boolean;
  seated: boolean;
  occupiedSeatIds: readonly string[];
  woodenFishStrikeCount: number;
  onWoodenFishContact: (strikeCount: number) => void;
  fortuneScene: FortuneScene;
  ritualSeatCommand: RefObject<RitualSeatCommand | null>;
  onRitualSeatResult: (kind: RitualSeatCommand["kind"], ritual: RitualAction, success: boolean) => void;
  onNearbyChange: (item: Interactable | null) => void;
  onAltarInteract: () => void;
  onSeatedChange: (seatId: string | null) => void;
};

export function GameWorld({ locked, seated, occupiedSeatIds, woodenFishStrikeCount, onWoodenFishContact, fortuneScene, ritualSeatCommand, onRitualSeatResult, onNearbyChange, onAltarInteract, onSeatedChange }: Props) {
  return <>
    <MainHallScene occupiedSeatIds={occupiedSeatIds} woodenFishStrikeCount={woodenFishStrikeCount} onWoodenFishContact={onWoodenFishContact} fortuneScene={fortuneScene} />
    <group>
      <Player locked={locked} seated={seated} ritualSeatCommand={ritualSeatCommand} onRitualSeatResult={onRitualSeatResult} onNearbyChange={onNearbyChange} onAltarInteract={onAltarInteract} onSeatedChange={onSeatedChange} />
    </group>
  </>;
}
