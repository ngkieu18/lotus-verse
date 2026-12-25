"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { chooseGuidanceAnswer } from "./guidanceData";
import { GuidanceAudio } from "./guidanceAudio";

export type GuidanceBookPhase = "closed" | "thinking" | "opening" | "answer";

export const THINKING_DURATION_MS = 4200;
export const SKIP_REVEAL_MS = 1600;
export const FLIP_DURATION_MS = 1250;

export function useGuidanceBook() {
  const [phase, setPhase] = useState<GuidanceBookPhase>("closed");
  const [answer, setAnswer] = useState<string | null>(null);
  const [canSkipThinking, setCanSkipThinking] = useState(false);

  const phaseRef = useRef<GuidanceBookPhase>("closed");
  const thinkingTimer = useRef<number | null>(null);
  const skipTimer = useRef<number | null>(null);
  const openingTimer = useRef<number | null>(null);
  const audioRef = useRef<GuidanceAudio | null>(null);

  const clearTimers = useCallback(() => {
    if (thinkingTimer.current !== null) {
      window.clearTimeout(thinkingTimer.current);
      thinkingTimer.current = null;
    }
    if (skipTimer.current !== null) {
      window.clearTimeout(skipTimer.current);
      skipTimer.current = null;
    }
    if (openingTimer.current !== null) {
      window.clearTimeout(openingTimer.current);
      openingTimer.current = null;
    }
  }, []);

  const beginOpening = useCallback(() => {
    if (phaseRef.current !== "thinking") return;
    if (thinkingTimer.current !== null) {
      window.clearTimeout(thinkingTimer.current);
      thinkingTimer.current = null;
    }
    if (skipTimer.current !== null) {
      window.clearTimeout(skipTimer.current);
      skipTimer.current = null;
    }

    phaseRef.current = "opening";
    setCanSkipThinking(false);
    setPhase("opening");
    audioRef.current?.playOpenSequence();

    openingTimer.current = window.setTimeout(() => {
      phaseRef.current = "answer";
      setPhase("answer");
      openingTimer.current = null;
    }, FLIP_DURATION_MS);
  }, []);

  const flip = useCallback(() => {
    if (phaseRef.current !== "closed") return;
    if (!audioRef.current) {
      audioRef.current = new GuidanceAudio();
    }
    audioRef.current.prime();
    audioRef.current.playThinkingBowl();

    const selected = chooseGuidanceAnswer();
    setAnswer(selected);
    setCanSkipThinking(false);
    phaseRef.current = "thinking";
    setPhase("thinking");

    skipTimer.current = window.setTimeout(() => {
      setCanSkipThinking(true);
      skipTimer.current = null;
    }, SKIP_REVEAL_MS);

    thinkingTimer.current = window.setTimeout(() => {
      thinkingTimer.current = null;
      beginOpening();
    }, THINKING_DURATION_MS);
  }, [beginOpening]);

  const skipThinking = useCallback(() => {
    if (phaseRef.current !== "thinking") return;
    beginOpening();
  }, [beginOpening]);

  const askAgain = useCallback(() => {
    clearTimers();
    audioRef.current?.stopAll();
    phaseRef.current = "closed";
    setCanSkipThinking(false);
    setAnswer(null);
    setPhase("closed");
  }, [clearTimers]);

  const close = useCallback(() => {
    clearTimers();
    audioRef.current?.dispose();
    audioRef.current = null;
    phaseRef.current = "closed";
    setCanSkipThinking(false);
    setAnswer(null);
    setPhase("closed");
  }, [clearTimers]);

  useEffect(() => {
    return () => {
      clearTimers();
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, [clearTimers]);

  return {
    phase,
    answer,
    canSkipThinking,
    flip,
    skipThinking,
    askAgain,
    close,
  };
}
