import { fortuneSticks, type Fortune } from "./fortuneData.ts";

export type FortunePhase = "idle" | "preparing" | "shaking" | "stick_falling" | "revealing" | "completed";
export type FortuneRound = { fortune: Fortune };
export type FortuneScene = {
  round: FortuneRound | null;
  onPhase: (phase: FortunePhase) => void;
  onImpact: (landing: boolean) => void;
};

export const fortuneTiming = { shake: 0.65, fall: 2.25, land: 3.23, reveal: 3.47, complete: 3.95 } as const;
export const shakePeriod = 0.36;
export const rattleBeats = Array.from({ length: 9 }, (_, i) => fortuneTiming.shake + shakePeriod * (0.25 + i / 2));

export function drawFortune(random = Math.random, deck = fortuneSticks): FortuneRound {
  return { fortune: deck[Math.floor(random() * deck.length)] };
}

export function getFortunePhase(elapsed: number | null): FortunePhase {
  if (elapsed === null) return "idle";
  if (elapsed < fortuneTiming.shake) return "preparing";
  if (elapsed < fortuneTiming.fall) return "shaking";
  if (elapsed < fortuneTiming.reveal) return "stick_falling";
  return elapsed < fortuneTiming.complete ? "revealing" : "completed";
}
