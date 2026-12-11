"use client";

import { Component, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import type { WebGLRenderer } from "three";
import { GameWorld } from "./GameWorld";
import type { Interactable } from "@/game/types/game";
import { TempleHUD } from "@/components/temple/TempleHUD";
import { InteractionPanel } from "@/components/temple/InteractionPanel";
import type { AltarActionId } from "@/features/temple/actions";
import { WoodenFishAudio } from "@/features/temple/wooden-fish/woodenFishAudio";
import { emptyProgress, readProgress, recordStrike, saveProgress } from "@/features/temple/wooden-fish/woodenFishService";
import { officiantSeat } from "@/game/config/altar";
import type { RitualSeatCommand } from "@/game/types/game";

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
  const [strikeCount, setStrikeCount] = useState(0);
  const previousStrike = useRef(-Infinity);
  const audio = useRef<WoodenFishAudio | null>(null);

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
    if (!menuOpen || selectedAction !== "wooden-fish" || seatedSeatId !== officiantSeat.id) return;
    const now = performance.now();
    const next = recordStrike(progressRef.current, now, previousStrike.current, seatedSeatId === officiantSeat.id);
    if (!next) return;
    previousStrike.current = now;
    progressRef.current = next;
    setWoodenFishProgress(next);
    try { saveProgress(window.localStorage, next); } catch { /* Storage may be disabled. */ }
    setStrikeCount(count => count + 1);
    if (soundEnabled) {
      audio.current ??= new WoodenFishAudio();
      void audio.current.strike();
    }
  }, [menuOpen, selectedAction, seatedSeatId, soundEnabled]);
  const updateNearby = useCallback((item: Interactable | null) => {
    setNearby(item);
    setStatus(null);
  }, []);

  const selectAction = useCallback((id: AltarActionId) => {
    setStatus(null);
    if (id === "wooden-fish") {
      ritualSeatCommand.current = { id: ++nextCommandId.current, kind: "sit" };
      return;
    }
    setSelectedAction(id);
  }, []);

  const onSeatedChange = useCallback((seatId: string | null) => {
    setSeatedSeatId(seatId);
    if (seatId === officiantSeat.id) {
      setStatus(null);
      setSelectedAction("wooden-fish");
      setMenuOpen(true);
    }
  }, []);

  const onRitualSeatResult = useCallback((kind: RitualSeatCommand["kind"], success: boolean) => {
    if (!success) {
      setStatus(kind === "sit" ? "Thảm gõ mõ đang được sử dụng." : "Chưa tìm được vị trí đứng dậy an toàn.");
      return;
    }
    setStatus(null);
    if (kind === "stand") {
      setSelectedAction(null);
      setMenuOpen(exitDestination.current === "menu");
    }
  }, []);

  const leaveRitual = useCallback((destination: "menu" | "closed") => {
    if (seatedSeatId === officiantSeat.id) {
      exitDestination.current = destination;
      ritualSeatCommand.current = { id: ++nextCommandId.current, kind: "stand" };
      return;
    }
    setSelectedAction(null);
    setMenuOpen(destination === "menu");
  }, [seatedSeatId]);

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
            ritualSeatCommand={ritualSeatCommand}
            onRitualSeatResult={onRitualSeatResult}
            onNearbyChange={updateNearby}
            onAltarInteract={openAltarMenu}
            onSeatedChange={onSeatedChange}
          />
        </Canvas>
       </Suspense>
      </WebGLErrorBoundary>
      <div className="pointer-events-none absolute left-5 top-5 rounded-full border border-white/10 bg-black/30 px-4 py-2 text-xs tracking-[0.18em] text-amber-50/75 backdrop-blur">LOTUSVERSE <span className="ml-2 tracking-normal text-white/45">Xoay: kéo chuột · Zoom: cuộn</span></div>
      <TempleHUD prompt={menuOpen ? null : seatedSeatId ? "Đứng dậy" : nearby?.label ?? null} />
      {!menuOpen && status && <div role="status" className="absolute bottom-24 left-1/2 -translate-x-1/2 rounded-lg bg-[#211b16] px-4 py-2 text-sm text-amber-100">{status}</div>}
      <InteractionPanel open={menuOpen} selected={selectedAction} onSelect={selectAction} onBack={backToMenu} onClose={closeMenu} woodenFishProgress={woodenFishProgress} soundEnabled={soundEnabled} onWoodenFishStrike={strikeWoodenFish} onToggleWoodenFishSound={() => setSoundEnabled(enabled => !enabled)} status={status} />
    </div>
  );
}
