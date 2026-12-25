"use client";

import { altarActions, type AltarActionId } from "@/features/temple/actions";
import { WoodenFishPanel } from "./WoodenFishPanel";
import type { AutoStrikeSpeed, WoodenFishProgress } from "@/features/temple/wooden-fish/woodenFishService";

type Props = {
  open: boolean;
  selected: AltarActionId | null;
  onSelect: (id: AltarActionId) => void;
  onBack: () => void;
  onClose: () => void;
  woodenFishProgress: WoodenFishProgress;
  soundEnabled: boolean;
  onWoodenFishStrike: () => void;
  onToggleWoodenFishSound: () => void;
  autoStrikeEnabled: boolean;
  onToggleAutoStrike: () => void;
  autoStrikeSpeed: AutoStrikeSpeed;
  onAutoStrikeSpeedChange: (speed: AutoStrikeSpeed) => void;
  status: string | null;
};

export function InteractionPanel({ open, selected, onSelect, onBack, onClose, woodenFishProgress, soundEnabled, onWoodenFishStrike, onToggleWoodenFishSound, autoStrikeEnabled, onToggleAutoStrike, autoStrikeSpeed, onAutoStrikeSpeedChange, status }: Props) {
  if (!open) return null;
  const action = altarActions.find((item) => item.id === selected);
  const woodenFishOpen = selected === "wooden-fish";
  return (
    <div className={woodenFishOpen
      ? "pointer-events-none absolute bottom-3 left-3 w-[min(17rem,calc(100vw-1.5rem))] sm:bottom-auto sm:left-5 sm:top-16"
      : "absolute inset-0 flex items-center justify-center bg-black/35 p-4"} role="presentation">
      <section role="dialog" aria-modal="true" aria-labelledby="altar-title" className={woodenFishOpen
        ? "pointer-events-auto max-h-[calc(100dvh-5rem)] overflow-y-auto rounded-xl border border-amber-100/20 bg-[#211b16]/90 p-3 text-amber-50 shadow-xl backdrop-blur-md"
        : "w-full max-w-md rounded-2xl border border-amber-100/15 bg-[#211b16]/95 p-6 text-amber-50 shadow-2xl backdrop-blur-md"}>
        <div className="flex items-start justify-between gap-4">
          <div>
            {!woodenFishOpen && <p className="text-[10px] uppercase tracking-[0.28em] text-amber-200/60">LotusVerse · Chánh điện</p>}
            <h2 id="altar-title" className={woodenFishOpen ? "text-sm font-medium" : "mt-2 text-xl font-medium"}>{action ? action.label : "Hành lễ tại bàn Tam Bảo"}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Đóng menu" className="rounded-lg px-3 py-1 text-xl text-amber-100/65 hover:bg-white/10 hover:text-white">×</button>
        </div>
        {woodenFishOpen ? (
          <WoodenFishPanel progress={woodenFishProgress} soundEnabled={soundEnabled} onStrike={onWoodenFishStrike} onToggleSound={onToggleWoodenFishSound} autoStrikeEnabled={autoStrikeEnabled} onToggleAutoStrike={onToggleAutoStrike} autoStrikeSpeed={autoStrikeSpeed} onAutoStrikeSpeedChange={onAutoStrikeSpeedChange} onEnd={onBack} />
        ) : action ? (
          <div className="mt-6 rounded-xl border border-amber-100/10 bg-black/15 p-5">
            <p className="text-sm leading-6 text-amber-50/75">Chức năng này sẽ được triển khai trong giai đoạn sau.</p>
            <button type="button" onClick={onBack} className="mt-5 text-sm text-amber-200 hover:text-amber-100">← Quay lại danh sách</button>
          </div>
        ) : (
          <ul className="mt-6 space-y-2">
            {altarActions.map((item) => <li key={item.id}><button type="button" onClick={() => onSelect(item.id)} className="flex w-full items-center justify-between rounded-xl border border-white/5 bg-white/[0.035] px-4 py-3 text-left text-sm transition hover:border-amber-100/20 hover:bg-amber-100/[0.08]"><span>{item.label}</span><span className="text-amber-200/50">›</span></button></li>)}
          </ul>
        )}
        {status && <p role="status" className="mt-3 text-sm text-amber-200">{status}</p>}
        {!woodenFishOpen && <p className="mt-5 text-xs text-amber-50/40">Nhấn Esc để đóng</p>}
      </section>
    </div>
  );
}
