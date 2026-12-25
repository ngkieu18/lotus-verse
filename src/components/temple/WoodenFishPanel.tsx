"use client";

import type { AutoStrikeSpeed, WoodenFishProgress } from "@/features/temple/wooden-fish/woodenFishService";

export function WoodenFishPanel({ progress, soundEnabled, onStrike, onToggleSound, autoStrikeEnabled, onToggleAutoStrike, autoStrikeSpeed, onAutoStrikeSpeedChange, onEnd }: {
  progress: WoodenFishProgress;
  soundEnabled: boolean;
  onStrike: () => void;
  onToggleSound: () => void;
  autoStrikeEnabled: boolean;
  onToggleAutoStrike: () => void;
  autoStrikeSpeed: AutoStrikeSpeed;
  onAutoStrikeSpeedChange: (speed: AutoStrikeSpeed) => void;
  onEnd: () => void;
}) {
  return (
    <div className="mt-3 space-y-3">
      <div className="flex justify-between gap-3 text-xs">
        <span>Điểm công đức <strong className="block text-xl text-[#d9b66f]">{progress.merit}</strong></span>
        <span>Lần gõ <strong className="block text-xl text-[#d9b66f]">{progress.strikes}</strong></span>
      </div>
      <button type="button" onClick={onStrike} disabled={autoStrikeEnabled} className="w-full rounded-lg bg-[#9b4b35] px-4 py-2 font-medium text-amber-50 hover:bg-[#ad5b3e] disabled:cursor-not-allowed disabled:opacity-40">Gõ mõ</button>
      <button type="button" onClick={onToggleAutoStrike} aria-pressed={autoStrikeEnabled} className="w-full rounded-lg border border-amber-200/30 px-4 py-2 text-sm font-medium text-amber-100 hover:bg-amber-100/10">
        {autoStrikeEnabled ? "Dừng tự động gõ" : "Tự động gõ"}
      </button>
      <div role="group" aria-label="Tốc độ tự động gõ" className="flex gap-2">
        {([1, 2, 3] as const).map(speed => (
          <button key={speed} type="button" onClick={() => onAutoStrikeSpeedChange(speed)} aria-pressed={autoStrikeSpeed === speed}
            aria-label={`Tốc độ x${speed}, khoảng ${speed} lần mỗi giây`}
            className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium ${autoStrikeSpeed === speed ? "border-amber-200/60 bg-amber-100/15 text-amber-100" : "border-amber-100/15 text-amber-100/65 hover:bg-amber-100/10"}`}>
            x{speed}
          </button>
        ))}
      </div>
      <button type="button" onClick={onToggleSound} aria-pressed={soundEnabled} className="block text-sm text-amber-200">
        Âm thanh {soundEnabled ? "Bật" : "Tắt"}
      </button>
      <button type="button" onClick={onEnd} className="text-sm text-amber-200 hover:text-amber-100">Kết thúc / Đứng dậy</button>
      <p className="text-[11px] text-amber-50/55">Điểm trò chơi lưu trên thiết bị này.</p>
    </div>
  );
}
