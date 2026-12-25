import { useEffect, useRef } from "react";
import type { Fortune } from "@/features/temple/fortune/fortuneData";
import type { FortunePhase } from "@/features/temple/fortune/fortuneRitual";

const phaseText = {
  preparing: "Đang nâng ống xăm…",
  shaking: "Đang lắc ống xăm…",
  stick_falling: "Que xăm đang rơi xuống khay…",
  revealing: "Đang mở giấy xăm…",
};

export function FortunePanel({ phase, fortune, onDraw, onClose, onComplete, status }: {
  phase: FortunePhase;
  fortune?: Fortune;
  onDraw: () => void;
  onClose: () => void;
  onComplete: (fortune: Fortune) => void;
  status: string | null;
}) {
  const result = phase === "completed" ? fortune : undefined;
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => { title.current?.focus(); }, [result]);

  return (
    <div className={`pointer-events-none absolute inset-x-3 bottom-3 flex justify-start sm:inset-x-auto sm:left-5 sm:top-16 sm:bottom-auto ${result ? "sm:w-[26rem]" : "sm:w-64"}`}>
      <section aria-labelledby="fortune-title" role="dialog" className={`pointer-events-auto relative w-full overflow-y-auto rounded-xl border shadow-xl ${result
        ? "max-h-[min(77dvh,42rem)] border-[#b58c55] bg-[#f1dfb8] p-3 text-[#442b1c] sm:max-h-[calc(100dvh-5rem)]"
        : "max-h-[calc(100dvh-5rem)] border-amber-100/20 bg-[#211b16]/95 p-4 text-amber-50"}`}>
        <button type="button" onClick={onClose} aria-label="Thoát nghi thức xin xăm" className="absolute right-4 top-3 z-10 rounded px-2 text-2xl hover:bg-black/10">×</button>
        {result ? (
          <article className="border border-[#b58c55]/70 px-4 py-5 sm:px-6">
            <p className="text-center text-xs font-semibold uppercase tracking-widest text-[#794134]">Quẻ số {String(result.number).padStart(2, "0")}</p>
            <h2 id="fortune-title" ref={title} tabIndex={-1} className="mt-1 text-center font-serif text-3xl text-[#632c21] focus:outline-none">{result.title}</h2>
            <p className="mt-1 text-center text-sm">{result.category}</p>
            <blockquote className="my-4 border-y border-[#b58c55]/55 py-3 text-center font-serif text-lg leading-relaxed">
              {result.poem.map(line => <p key={line}>{line}</p>)}
            </blockquote>
            <h3 className="font-semibold">Lời giải</h3>
            <p className="mt-1 text-sm leading-relaxed">{result.interpretation}</p>
            <h3 className="mt-3 font-semibold">Lời chiêm nghiệm</h3>
            <p className="mt-1 text-sm leading-relaxed">{result.advice}</p>
            <p className="mt-4 text-xs leading-relaxed text-[#664937]">Quẻ mẫu hư cấu trong LotusVerse, dùng để chiêm nghiệm. Kết quả không dự đoán tương lai.</p>
            <button type="button" onClick={() => onComplete(result)} className="mt-4 w-full rounded-md bg-[#783a2c] px-3 py-2.5 text-sm font-semibold text-amber-50 hover:bg-[#904b3a]">Hoàn thành</button>
          </article>
        ) : (
          <>
            <h2 id="fortune-title" ref={title} tabIndex={-1} className="pr-10 font-medium focus:outline-none">Xin xăm</h2>
            {phase === "idle" ? (
              <button type="button" onClick={onDraw} className="mt-4 w-full rounded-md bg-[#874535] px-3 py-2 text-sm font-medium hover:bg-[#9b5040]">Lắc ống xăm</button>
            ) : (
              <p role="status" className="mt-3 text-sm text-amber-100/85">{phase === "completed" ? "Đã mở giấy xăm." : phaseText[phase]}</p>
            )}
          </>
        )}
        {status && <p role="status" className="mt-2 text-sm">{status}</p>}
      </section>
    </div>
  );
}
