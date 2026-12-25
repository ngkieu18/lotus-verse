"use client";
import { advanceIncensePhase } from "@/features/temple/incense/incenseRitual";
import { IncenseAudio } from "@/features/temple/incense/incenseAudio";
import type { IncenseAudioEvent, IncensePhase } from "@/features/temple/incense/incenseRitual";

import { Component, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import type { WebGLRenderer } from "three";
import { GameWorld } from "./GameWorld";
import type { Interactable } from "@/game/types/game";
import { TempleHUD } from "@/components/temple/TempleHUD";
import { InteractionPanel } from "@/components/temple/InteractionPanel";
import { DonationPanel } from "@/components/temple/DonationPanel";
import { FortunePanel } from "@/components/temple/FortunePanel";
import { GuidanceBookPanel } from "@/components/temple/GuidanceBookPanel";
import { useGuidanceBook } from "@/features/temple/guidance/useGuidanceBook";
import type { AltarActionId } from "@/features/temple/actions";
import { WoodenFishAudio } from "@/features/temple/wooden-fish/woodenFishAudio";
import { autoStrikeCooldownMs, autoStrikeIntervals, canStartStrike, emptyProgress, readProgress, recordStrike, saveProgress, strikeIntervalMs, type AutoStrikeSpeed } from "@/features/temple/wooden-fish/woodenFishService";
import { donationStation, fortuneStation, incensePlacement, officiantSeat } from "@/game/config/altar";
import { ritualStations } from "@/game/config/seats";
import type { RitualAction, RitualSeatCommand } from "@/game/types/game";
import { useFortuneRitual } from "@/features/temple/fortune/useFortuneRitual";

import { IncenseContext } from "@/features/temple/incense/IncenseContext";
import { IncensePanel } from "@/components/temple/IncensePanel";

function LoadingOverlay() {
  return <div className="absolute inset-0 grid place-items-center bg-[#171513] text-sm tracking-wide text-amber-100/80">Đang khởi tạo không gian…</div>;
}

class WebGLErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error("LotusVerse scene initialization failed:", error);
  }

  render() {
    if (this.state.hasError) {
      return <div role="alert" className="grid h-full place-items-center bg-[#171513] p-6 text-center text-amber-100">Không thể khởi tạo không gian 3D. Hãy bật tăng tốc phần cứng hoặc thử trình duyệt hỗ trợ WebGL.</div>;
    }
    return this.props.children;
  }
}

export function TempleCanvas() {
  const [nearby, setNearby] = useState<Interactable | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedAction, setSelectedAction] = useState<AltarActionId | null>(null);
  const [seatedSeatId, setSeatedSeatId] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const ritualSeatCommand = useRef<RitualSeatCommand | null>(null);
  const nextCommandId = useRef(0);
  const exitDestination = useRef<"menu" | "closed">("menu");
  const [woodenFishProgress, setWoodenFishProgress] = useState(emptyProgress);
  const progressRef = useRef(emptyProgress);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [autoStrikeEnabled, setAutoStrikeEnabled] = useState(false);
  const [autoStrikeSpeed, setAutoStrikeSpeed] = useState<AutoStrikeSpeed>(1);
  const [strikeCount, setStrikeCount] = useState(0);
  const strikeSequence = useRef(0);
  const pendingStrike = useRef<{ id: number; requestedAt: number; cooldownMs: number } | null>(null);
  const previousStrike = useRef(-Infinity);
  const audio = useRef<WoodenFishAudio | null>(null);
  const fortune = useFortuneRitual();
  const guidance = useGuidanceBook();
const [incensePhase, setIncensePhase] = useState<IncensePhase>("idle");
const [incenseBowCount, setIncenseBowCount] = useState(0);
const [incenseWish, setIncenseWish] = useState("");
const incenseRequested = useRef(false);
const incenseAudioRef = useRef<IncenseAudio | null>(null);

useEffect(() => {
  const audio = new IncenseAudio();
  incenseAudioRef.current = audio;
  return () => {
    audio.dispose();
    incenseAudioRef.current = null;
  };
}, []);

const playIncenseEvent = useCallback((event: IncenseAudioEvent, bowIndex = 0) => {
  const audio = incenseAudioRef.current;
  if (!audio) return;
  if (event === "ignition") audio.playIgnition();
  else if (event === "bow") audio.playBowBell(bowIndex);
  else audio.playPlantChime();
}, []);

const startIncenseRitual = useCallback((wishText: string) => {
  if (ritualSeatCommand.current || !menuOpen || selectedAction !== "incense" || seatedSeatId !== fortuneStation.id || incensePhase !== "idle" || !wishText.trim()) return;
  incenseAudioRef.current?.prime();
  setIncenseWish(wishText.trim().slice(0, 300));
  setIncenseBowCount(0);
  setIncensePhase("lighting");
}, [incensePhase, menuOpen, selectedAction, seatedSeatId]);

const incenseContextValue = useMemo(
  () => ({
    phase: incensePhase,
    bowCount: incenseBowCount,
    wish: incenseWish,
    stationPosition: incensePlacement.position,
    stationRotation: incensePlacement.rotation,
    onPhaseAdvance: (next: IncensePhase) => setIncensePhase(current => advanceIncensePhase(current, next)),
    onBowChange: setIncenseBowCount,
    playEvent: playIncenseEvent,
  }),
  [incenseBowCount, incensePhase, incenseWish, playIncenseEvent],
);

  useEffect(() => {
    let saved = { ...emptyProgress };
    try { saved = readProgress(window.localStorage); } catch { /* Storage may be disabled. */ }
    progressRef.current = saved;
    setWoodenFishProgress(saved);
  }, []);

  useEffect(() => {
    if (menuOpen && selectedAction === "wooden-fish") return;
    audio.current?.dispose();
    audio.current = null;
  }, [menuOpen, selectedAction]);

  useEffect(() => () => { audio.current?.dispose(); }, []);

  const strikeWoodenFish = useCallback(() => {
    if (document.hidden || ritualSeatCommand.current) return;
    if (!menuOpen || selectedAction !== "wooden-fish" || seatedSeatId !== officiantSeat.id) return;
    const now = performance.now();
    const cooldownMs = autoStrikeEnabled ? autoStrikeCooldownMs : strikeIntervalMs;
    if (!canStartStrike(now, previousStrike.current, true, pendingStrike.current !== null, cooldownMs)) return;
    const id = ++strikeSequence.current;
    pendingStrike.current = { id, requestedAt: now, cooldownMs };
    setStrikeCount(id);
    if (soundEnabled) {
      audio.current ??= new WoodenFishAudio();
      audio.current.prime();
    }
  }, [autoStrikeEnabled, menuOpen, selectedAction, seatedSeatId, soundEnabled]);

  const toggleAutoStrike = useCallback(() => {
    if (autoStrikeEnabled) {
      setAutoStrikeEnabled(false);
      return;
    }
    if (!menuOpen || selectedAction !== "wooden-fish" || seatedSeatId !== officiantSeat.id || ritualSeatCommand.current || document.hidden) return;
    // The first strike also primes Web Audio within the user's click.
    strikeWoodenFish();
    setAutoStrikeEnabled(true);
  }, [autoStrikeEnabled, menuOpen, selectedAction, seatedSeatId, strikeWoodenFish]);

  const toggleWoodenFishSound = useCallback(() => {
    if (!soundEnabled) {
      audio.current ??= new WoodenFishAudio();
      audio.current.prime();
    }
    setSoundEnabled(enabled => !enabled);
  }, [soundEnabled]);

  useEffect(() => {
    if (!autoStrikeEnabled || !menuOpen || selectedAction !== "wooden-fish" || seatedSeatId !== officiantSeat.id) return;
    const timer = window.setInterval(strikeWoodenFish, autoStrikeIntervals[autoStrikeSpeed]);
    const stopWhenHidden = () => {
      if (document.hidden) setAutoStrikeEnabled(false);
    };
    document.addEventListener("visibilitychange", stopWhenHidden);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", stopWhenHidden);
    };
  }, [autoStrikeEnabled, autoStrikeSpeed, menuOpen, selectedAction, seatedSeatId, strikeWoodenFish]);

  const onWoodenFishContact = useCallback((id: number) => {
    const pending = pendingStrike.current;
    if (!pending || pending.id !== id) return;
    pendingStrike.current = null;
    if (!menuOpen || selectedAction !== "wooden-fish" || seatedSeatId !== officiantSeat.id) return;
    const next = recordStrike(progressRef.current, pending.requestedAt, previousStrike.current, true, pending.cooldownMs);
    if (!next) return;
    previousStrike.current = pending.requestedAt;
    progressRef.current = next;
    setWoodenFishProgress(next);
    try { saveProgress(window.localStorage, next); } catch { /* Storage may be disabled. */ }
    if (soundEnabled) audio.current?.strike();
  }, [menuOpen, selectedAction, seatedSeatId, soundEnabled]);
  const updateNearby = useCallback((item: Interactable | null) => {
    setNearby(item);
    setStatus(null);
  }, []);

  const selectAction = useCallback((id: AltarActionId) => {
    if (ritualSeatCommand.current) return;
    setStatus(null);
    incenseRequested.current = id === "incense";
    if (id === "incense") {
      ritualSeatCommand.current = { id: ++nextCommandId.current, kind: "sit", ritual: "fortune", placement: incensePlacement };
      return;
    }
    if (id === "wooden-fish" || id === "fortune" || id === "merit-box") {
      ritualSeatCommand.current = { id: ++nextCommandId.current, kind: "sit", ritual: id };
      return;
    }
    setSelectedAction(id);
  }, []);

  const onSeatedChange = useCallback((seatId: string | null) => {
    setSeatedSeatId(seatId);
    if (seatId !== officiantSeat.id) {
      pendingStrike.current = null;
      setAutoStrikeEnabled(false);
    }
    if (seatId === officiantSeat.id || seatId === fortuneStation.id || seatId === donationStation.id) {
      setStatus(null);
      setSelectedAction(seatId === donationStation.id ? "merit-box" : seatId === fortuneStation.id ? (incenseRequested.current ? "incense" : "fortune") : "wooden-fish");
      setMenuOpen(true);
    }
  }, []);

  const onRitualSeatResult = useCallback((kind: RitualSeatCommand["kind"], ritual: RitualAction, success: boolean) => {
    if (!success) {
      if (kind === "sit" && incenseRequested.current) {
        incenseRequested.current = false;
        setStatus("Vị trí hành lễ đang có người sử dụng.");
        return;
      }
      setStatus(kind === "sit" ? ritualStations[ritual].occupiedLabel : "Chưa tìm được vị trí đứng dậy an toàn.");
      return;
    }
    setStatus(null);
    if (kind === "stand") {
      setSelectedAction(null);
      setMenuOpen(exitDestination.current === "menu");
    }
  }, []);

  const resetFortune = fortune.reset;
  const leaveRitual = useCallback((destination: "menu" | "closed") => {
    guidance.close();
    setAutoStrikeEnabled(false);
    incenseAudioRef.current?.stopAll();
    setIncensePhase("idle");
    setIncenseBowCount(0);
    setIncenseWish("");
    incenseRequested.current = false;
    const ritual = seatedSeatId === donationStation.id ? "merit-box" : seatedSeatId === fortuneStation.id ? "fortune" : seatedSeatId === officiantSeat.id ? "wooden-fish" : null;
    if (ritual) {
      pendingStrike.current = null;
      if (ritual === "fortune") resetFortune();
      exitDestination.current = destination;
      ritualSeatCommand.current = { id: ++nextCommandId.current, kind: "stand", ritual };
      return;
    }
    ritualSeatCommand.current = null;
    setSelectedAction(null);
    setMenuOpen(destination === "menu");
  }, [guidance.close, resetFortune, seatedSeatId]);

  const closeMenu = useCallback(() => leaveRitual("closed"), [leaveRitual]);
  const backToMenu = useCallback(() => leaveRitual("menu"), [leaveRitual]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code === "Escape" && menuOpen) closeMenu();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeMenu, menuOpen]);

  const openAltarMenu = useCallback(() => {
    setSelectedAction(null);
    setMenuOpen(true);
  }, []);

  return (
    <div className="relative h-full w-full bg-[#171513]">
      <IncenseContext.Provider value={incenseContextValue}>
      <WebGLErrorBoundary>
       <Suspense fallback={<LoadingOverlay />}>
        <Canvas
          camera={{ position: [18, 15, 24], fov: 48, near: 0.1, far: 100 }}
          dpr={[1, 1.75]}
          shadows
          onCreated={({ gl }: { gl: WebGLRenderer }) => {
            gl.setClearColor("#211c18");
          }}
          fallback={<div className="grid h-full place-items-center p-6 text-center text-amber-100">Trình duyệt này không hỗ trợ WebGL.</div>}
        >
          <GameWorld
            locked={menuOpen}
            seated={Boolean(seatedSeatId)}
            occupiedSeatIds={seatedSeatId ? [seatedSeatId] : []}
            woodenFishStrikeCount={strikeCount}
            onWoodenFishContact={onWoodenFishContact}
            fortuneScene={fortune.scene}
            ritualSeatCommand={ritualSeatCommand}
            onRitualSeatResult={onRitualSeatResult}
            onNearbyChange={updateNearby}
            onAltarInteract={openAltarMenu}
            onSeatedChange={onSeatedChange}
          />
        </Canvas>
       </Suspense>
      </WebGLErrorBoundary>
      </IncenseContext.Provider>
      <div className="pointer-events-none absolute left-5 top-5 rounded-full border border-white/10 bg-black/30 px-4 py-2 text-xs tracking-[0.18em] text-amber-50/75 backdrop-blur">LOTUSVERSE <span className="ml-2 tracking-normal text-white/45">Xoay: kéo chuột · Zoom: cuộn</span></div>
      <TempleHUD prompt={menuOpen ? null : seatedSeatId ? "Đứng dậy" : nearby?.label ?? null} />
      {!menuOpen && status && <div role="status" className="absolute bottom-24 left-1/2 -translate-x-1/2 rounded-lg bg-[#211b16] px-4 py-2 text-sm text-amber-100">{status}</div>}
      {menuOpen && selectedAction === "guidance" ? (
        <GuidanceBookPanel phase={guidance.phase} answer={guidance.answer} canSkipThinking={guidance.canSkipThinking} onFlip={guidance.flip} onSkipThinking={guidance.skipThinking} onAskAgain={guidance.askAgain} onClose={closeMenu} onBack={backToMenu} />
      ) : menuOpen && selectedAction === "incense" && seatedSeatId === fortuneStation.id ? (
        <IncensePanel phase={incensePhase} bowCount={incenseBowCount} wish={incenseWish} onStart={startIncenseRitual} onClose={closeMenu} />
      ) : menuOpen && selectedAction === "fortune" && seatedSeatId === fortuneStation.id ? (
        <FortunePanel
          phase={fortune.phase}
          fortune={fortune.fortune}
          onDraw={() => { if (!ritualSeatCommand.current) fortune.start(); }}
          onClose={closeMenu}
          onComplete={closeMenu}
          status={status}
        />
      ) : (
        <InteractionPanel open={menuOpen} selected={selectedAction} onSelect={selectAction} onBack={backToMenu} onClose={closeMenu} woodenFishProgress={woodenFishProgress} soundEnabled={soundEnabled} onWoodenFishStrike={strikeWoodenFish} onToggleWoodenFishSound={toggleWoodenFishSound} autoStrikeEnabled={autoStrikeEnabled} onToggleAutoStrike={toggleAutoStrike} autoStrikeSpeed={autoStrikeSpeed} onAutoStrikeSpeedChange={setAutoStrikeSpeed} status={status} />
      )}
    </div>
  );
}
