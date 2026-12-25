import { incensePlacement } from "../../../game/config/altar.ts";
import { createContext } from "react";
import type { IncenseAudioEvent, IncensePhase } from "./incenseRitual.ts";

export type IncenseContextValue = {
  phase: IncensePhase;
  bowCount: number;
  wish: string;
  stationPosition: readonly [number, number, number];
  stationRotation: number;
  onPhaseAdvance: (next: IncensePhase) => void;
  onBowChange: (count: number) => void;
  playEvent: (event: IncenseAudioEvent, bowIndex?: number) => void;
};

const noop = () => {};

export const defaultIncenseContextValue: IncenseContextValue = {
  phase: "idle",
  bowCount: 0,
  wish: "",
  stationPosition: incensePlacement.position,
  stationRotation: incensePlacement.rotation,
  onPhaseAdvance: noop,
  onBowChange: noop,
  playEvent: noop,
};

export const IncenseContext = createContext<IncenseContextValue>(defaultIncenseContextValue);
