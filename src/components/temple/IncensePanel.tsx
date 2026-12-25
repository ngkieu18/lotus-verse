"use client";

import { useState } from "react";
import {
  INCENSE_TIMELINE,
  INCENSE_WISH_PRESETS,
  type IncensePhase,
} from "@/features/temple/incense/incenseRitual";

type Props = {
  phase: IncensePhase;
  bowCount: number;
  wish: string;
  onStart: (wishText: string) => void;
  onClose: () => void;
};

function getPhaseLabel(phase: IncensePhase, bowCount: number): string {
  switch (phase) {
    case "lighting":
      return "Đang châm nhang…";
    case "bowing":
      return `Đang thành tâm vái lạy (${Math.min(bowCount + 1, INCENSE_TIMELINE.bowCount)}/${INCENSE_TIMELINE.bowCount})…`;
    case "planting":
      return "Đang cắm nhang vào lư…";
    case "lit":
      return "Nhang đã được thắp.";
    default:
      return "Thắp nhang";
  }
}

function getProgress(phase: IncensePhase, bowCount: number): number {
  if (phase === "lighting") return 22;
  if (phase === "bowing") return 35 + Math.round((bowCount / INCENSE_TIMELINE.bowCount) * 45);
  if (phase === "planting") return 90;
  if (phase === "lit") return 100;
  return 0;
}

export function IncensePanel({ phase, bowCount, wish, onStart, onClose }: Props) {
  const [draftWish, setDraftWish] = useState(wish);

  return (
    <section
      role="dialog"
      aria-labelledby="incense-title"
      className="absolute left-3 top-16 max-h-[80dvh] w-[min(22rem,calc(100vw-1.5rem))] overflow-auto rounded-xl border border-amber-100/20 bg-[#211b16]/95 p-5 text-amber-50 shadow-xl backdrop-blur"
    >
      <h2 id="incense-title" className="text-lg font-medium">
        Thắp nhang
      </h2>

      {phase === "idle" ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const cleaned = draftWish.trim();
            if (cleaned) onStart(cleaned);
          }}
        >
          <label htmlFor="incense-wish" className="mt-4 block text-sm text-amber-100/90">
            Lời nguyện
          </label>
          <textarea
            id="incense-wish"
            value={draftWish}
            onChange={(event) => setDraftWish(event.target.value)}
            maxLength={300}
            required
            rows={3}
            placeholder="Nhập lời nguyện của bạn…"
            className="mt-2 w-full rounded border border-amber-100/15 bg-black/25 p-2 text-sm focus:border-amber-200/45 focus:outline-none"
          />
          <div className="my-3 flex flex-wrap gap-2">
            {INCENSE_WISH_PRESETS.map((text) => (
              <button
                type="button"
                key={text}
                onClick={() => setDraftWish(text)}
                className="rounded border border-amber-100/20 px-2 py-1 text-xs text-amber-100/90 transition hover:border-amber-200/45 hover:bg-amber-100/10"
              >
                {text}
              </button>
            ))}
          </div>
          <button
            disabled={!draftWish.trim()}
            className="w-full rounded bg-[#9b4b35] p-2 text-sm font-medium transition hover:bg-[#aa553e] disabled:opacity-40"
          >
            Xác nhận thắp nhang
          </button>
        </form>
      ) : (
        <div className="my-4 space-y-3" role="status">
          <p className="text-sm text-amber-100">{getPhaseLabel(phase, bowCount)}</p>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-[#d7ad5c] transition-all duration-500"
              style={{ width: `${getProgress(phase, bowCount)}%` }}
            />
          </div>
          {wish && <p className="text-xs leading-5 text-amber-50/80">{wish}</p>}
        </div>
      )}

      <button type="button" onClick={onClose} className="mt-2 text-sm text-amber-200 hover:text-amber-100">
        Kết thúc nghi thức
      </button>
    </section>
  );
}
