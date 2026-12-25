import { useCallback, useEffect, useRef, useState } from "react";
import { FortuneAudio } from "./fortuneAudio";
import { drawFortune, type FortunePhase, type FortuneRound } from "./fortuneRitual";

export function useFortuneRitual() {
  const [round, setRound] = useState<FortuneRound | null>(null);
  const [phase, setPhase] = useState<FortunePhase>("idle");
  const active = useRef<FortuneRound | null>(null);
  const audio = useRef<FortuneAudio | null>(null);

  const disposeAudio = useCallback(() => {
    audio.current?.dispose();
    audio.current = null;
  }, []);

  useEffect(() => disposeAudio, [disposeAudio]);

  const start = useCallback(() => {
    if (active.current) return;
    const next = drawFortune();
    active.current = next;
    audio.current = new FortuneAudio();
    audio.current.prime();
    setRound(next);
    setPhase("preparing");
  }, []);

  const reset = useCallback(() => {
    active.current = null;
    disposeAudio();
    setRound(null);
    setPhase("idle");
  }, [disposeAudio]);

  const onPhase = useCallback((value: FortunePhase) => {
    if (active.current) setPhase(value);
  }, []);

  const onImpact = useCallback((landing: boolean) => audio.current?.play(landing), []);

  return { phase, fortune: round?.fortune, start, reset, scene: { round, onPhase, onImpact } };
}
