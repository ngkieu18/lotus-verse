"use client";

import type { WoodenFishProgress } from "@/features/temple/wooden-fish/woodenFishService";

export function WoodenFishPanel({ progress, soundEnabled, onStrike, onToggleSound, onEnd }: {
  progress: WoodenFishProgress;
  soundEnabled: boolean;
  onStrike: () => void;
  onToggleSound: () => void;
  onEnd: () => void;
}) {
  return (
    <div className="mt-3 space-y-3">
      <div className="flex justify-between gap-3 text-xs">
        <span>Điểm công đức <strong className="block text-xl text-[#d9b66f]">{progress.merit}</strong></span>
        <span>Lần gõ <strong className="block text-xl text-[#d9b66f]">{progress.strikes}</strong></span>
      </div>
      <button type="button" onClick={onStrike} className="w-full rounded-lg bg-[#9b4b35] px-4 py-2 font-medium text-amber-50 hover:bg-[#ad5b3e]">Gõ mõ</button>
      <button type="button" onClick={onToggleSound} aria-pressed={soundEnabled} className="block text-sm text-amber-200">
        Âm thanh {soundEnabled ? "Bật" : "Tắt"}
      </button>
      <button type="button" onClick={onEnd} className="text-sm text-amber-200 hover:text-amber-100">Kết thúc / Đứng dậy</button>
      <p className="text-[11px] text-amber-50/55">Điểm trò chơi lưu trên thiết bị này.</p>
    </div>
  );
}
