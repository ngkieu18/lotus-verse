# LotusVerse — Trích riêng chức năng Vị Thần Của Những Quyết Định

Các đoạn dưới đây được lấy từ source hiện tại. Chỉ gồm action cuốn sách, state, câu trả lời và giao diện; không kèm chức năng gameplay khác.

## Action trong menu

Nguồn: `src/features/temple/actions.ts`.

```ts
{ id: "guidance", label: "Vị thần của những quyết định" },
```

## Bộ câu trả lời

## guidanceData.ts

Nguồn: `src/features/temple/guidance/guidanceData.ts`.

```tsx
export const guidanceAnswers = [
  "Hãy cho mình thêm thời gian để nhìn rõ điều quan trọng.",
  "Một cuộc trò chuyện chân thành có thể mở ra góc nhìn mới.",
  "Bước nhỏ có thể điều chỉnh cũng là một khởi đầu tốt.",
  "Thử cân nhắc điều bạn muốn gìn giữ lâu dài.",
  "Bạn có thể tìm thêm thông tin trước khi quyết định.",
  "Hãy lắng nghe cảm nhận và kiểm tra nó bằng thực tế.",
  "Chọn điều phù hợp với giá trị bạn muốn sống theo.",
  "Thử viết ra các lựa chọn và hệ quả của chúng.",
  "Bạn không cần giải quyết mọi thứ trong cùng một ngày.",
  "Một người đáng tin có thể giúp bạn soi rõ lựa chọn.",
  "Hãy để ý lựa chọn nào tạo thêm không gian phát triển.",
  "Bắt đầu từ điều mình kiểm soát được hôm nay.",
] as const;

export function chooseGuidanceAnswer(random: () => number = Math.random): string {
  const index = Math.min(guidanceAnswers.length - 1, Math.floor(random() * guidanceAnswers.length));
  return guidanceAnswers[index];
}
```

## useGuidanceBook.ts

Nguồn: `src/features/temple/guidance/useGuidanceBook.ts`.

```tsx
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { chooseGuidanceAnswer } from "./guidanceData";

export type GuidanceBookPhase = "closed" | "thinking" | "opening" | "answer";
const FLIP_DURATION_MS = 1250;
const THINKING_DURATION_MS = 4800;

export function useGuidanceBook() {
  const [phase, setPhase] = useState<GuidanceBookPhase>("closed");
  const [answer, setAnswer] = useState<string | null>(null);
  const timer = useRef<number | null>(null);
  const startTimer = useRef<number | null>(null);

  const flip = useCallback(() => {
    if (phase !== "closed") return;
    setPhase("thinking");
    startTimer.current = window.setTimeout(() => {
      startTimer.current = null;
      setAnswer(chooseGuidanceAnswer());
      setPhase("opening");
      timer.current = window.setTimeout(() => {
        setPhase("answer");
        timer.current = null;
      }, FLIP_DURATION_MS);
    }, THINKING_DURATION_MS);
  }, [phase]);

  const askAgain = useCallback(() => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    if (startTimer.current !== null) window.clearTimeout(startTimer.current);
    startTimer.current = null;
    timer.current = null;
    setAnswer(null);
    setPhase("closed");
  }, []);

  const close = useCallback(() => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    if (startTimer.current !== null) window.clearTimeout(startTimer.current);
    startTimer.current = null;
    timer.current = null;
  }, []);
  useEffect(() => close, [close]);

  return { phase, answer, flip, askAgain, close };
}
```

## GuidanceBookPanel.tsx

Nguồn: `src/components/temple/GuidanceBookPanel.tsx`.

```tsx
"use client";

import type { GuidanceBookPhase } from "@/features/temple/guidance/useGuidanceBook";

export function GuidanceBookPanel({ phase, answer, onFlip, onAskAgain, onClose, onBack }: {
  phase: GuidanceBookPhase;
  answer: string | null;
  onFlip: () => void;
  onAskAgain: () => void;
  onClose: () => void;
  onBack: () => void;
}) {
  const closed = phase === "closed";
  const thinking = phase === "thinking";
  const opening = phase === "opening";
  return <div className="absolute inset-0 flex items-center justify-center overflow-auto bg-[radial-gradient(ellipse_at_center,rgba(206,138,58,.24),rgba(23,21,19,.96)_72%)] p-4 text-[#f6eedc]">
    <section role="dialog" aria-modal="true" aria-labelledby="guidance-title" className="relative flex max-h-full w-full max-w-3xl flex-col items-center overflow-y-auto rounded-2xl border border-[#d5b879]/35 bg-[rgba(33,27,22,.88)] px-5 py-6 shadow-2xl backdrop-blur sm:px-10">
      <div className="flex w-full items-start justify-between gap-4">
        <div><p className="text-[10px] uppercase tracking-[0.24em] text-amber-200/60">LotusVerse · Trải nghiệm mô phỏng</p><h2 id="guidance-title" className="mt-2 font-serif text-2xl">Vị Thần Của Những Quyết Định</h2></div>
        <button type="button" onClick={onClose} aria-label="Đóng sách" className="rounded px-3 py-1 text-xl text-amber-100/65 hover:bg-white/10">×</button>
      </div>
      <div className="relative my-7 grid aspect-square w-[min(72vw,23rem)] place-items-center [perspective:1000px]">
        <div aria-hidden="true" className="absolute inset-0 rounded-full border border-[#d5b879]/40 shadow-[0_0_55px_20px_rgba(206,138,58,.14),inset_0_0_45px_rgba(206,138,58,.1)]" />
        <div aria-hidden="true" className="absolute inset-[9%] rounded-full border border-dashed border-[#f5e2b3]/40 animate-[spin_50s_linear_infinite]" />
        <div aria-hidden="true" className="absolute inset-[18%] rounded-full border border-[#d5b879]/30" />
        {thinking && <div aria-hidden="true" className="absolute inset-[4%] rounded-full border-[3px] border-transparent border-t-[#f5e2b3] animate-[spin_4.8s_linear_infinite]" />}
        <div className={`relative h-[min(78vw,20rem)] w-[min(60vw,15rem)] [transform-style:preserve-3d] ${thinking ? "animate-[guidanceBreathe_2.8s_ease-in-out_infinite]" : "animate-[guidanceFloat_4s_ease-in-out_infinite]"} ${opening || phase === "answer" ? "translate-x-1/2" : "translate-x-0"} transition-transform duration-[1450ms] [transition-timing-function:cubic-bezier(.18,.86,.22,1)]`}>
          <div className="absolute inset-0 rounded-[4px_12px_12px_4px] border border-[#d5b879]/60 bg-gradient-to-br from-[#6d3228] to-[#4e221b] shadow-[0_25px_55px_rgba(0,0,0,.65),0_0_32px_rgba(196,128,52,.18)]" />
          <div className="absolute inset-y-0 left-0 z-10 w-5 bg-gradient-to-r from-[#32110d] via-[#8b4934] to-[#4a1c16] shadow-lg" />
          <div className="absolute inset-y-3 right-0 w-3 translate-x-2 bg-[repeating-linear-gradient(to_right,#e8d5ad_0px,#c5aa79_1px,#f5e9cb_2px,#d6be8f_3px)]" />
          {[0, 1, 2, 3].map((leaf) => <div key={leaf} aria-hidden="true" className={`absolute inset-1 origin-left rounded-r-xl border border-[#d5b879]/55 bg-[#e8d8b5] shadow-md transition-transform [transition-duration:1450ms] [transition-timing-function:cubic-bezier(.18,.86,.22,1)] ${opening || phase === "answer" ? "[transform:rotateY(-180deg)]" : "[transform:rotateY(0deg)]"}`} style={{ zIndex: 5 + leaf, transitionDelay: opening || phase === "answer" ? `${leaf * 100}ms` : "0ms" }} />)}
          <div className={`absolute inset-0 z-20 origin-left rounded-[4px_12px_12px_4px] border border-[#d5b879]/70 bg-[radial-gradient(ellipse_at_center,#754035,#4e221b)] p-5 text-center shadow-[inset_10px_0_18px_rgba(0,0,0,.42)] transition-transform [transition-duration:1550ms] [transition-timing-function:cubic-bezier(.18,.86,.22,1)] [backface-visibility:hidden] ${opening || phase === "answer" ? "[transform:rotateY(-180deg)]" : "[transform:rotateY(0deg)]"}`}>
            <div className="absolute inset-3 border border-[#d5b879]/50" />
            <div className="relative grid h-full place-items-center content-center gap-3 font-serif text-[#f5e2b3]">
              <div className="text-5xl text-[#e5c780]">✿</div><p className="text-sm uppercase tracking-[.25em]">Vị Thần</p><p className="text-lg">Của Những Quyết Định</p>
              {closed && <p className="mt-3 text-xs italic text-[#f5e2b3]/75">Chạm để lật mở</p>}
            </div>
          </div>
          <div className="absolute inset-0 z-0 grid content-center gap-3 rounded-r-lg border border-[#d5b879]/60 bg-[#f5e9cb] p-5 pl-8 text-center text-[#412b20] shadow-inner">
            {closed || opening ? <><p className="font-serif text-xl">Tĩnh lặng</p><p className="text-sm">Hãy nghĩ về câu hỏi của bạn.</p></> : <><p className="text-xs uppercase tracking-widest text-[#80583b]">Một gợi ý để suy ngẫm</p><p role="status" className="font-serif text-xl leading-relaxed">{answer}</p><span className="text-xs text-[#80583b]">TÂM</span></>}
          </div>
          <div className="absolute -bottom-5 left-8 z-30 h-12 w-3 -rotate-2 bg-gradient-to-r from-[#6e1512] via-[#a82820] to-[#5c100d] shadow-lg" />
        </div>
      </div>
      {closed ? <><p className="mb-3 text-center font-serif text-lg text-[#f5e2b3]">Hãy nghĩ về câu hỏi của bạn. Khi sẵn sàng, hãy lật sách.</p><button type="button" onClick={onFlip} className="w-full max-w-xs rounded-lg border border-[#d5b879]/60 bg-gradient-to-b from-[#7a3c30] to-[#4e221b] px-4 py-3 font-serif text-lg text-[#f5e2b3] shadow-lg hover:brightness-125">Lật sách</button></> : thinking ? <div role="status" className="min-h-12 text-center font-serif text-lg text-[#f5e2b3] animate-pulse">Hít một hơi thật chậm…<p className="text-sm">Giữ yên tâm trí, nghĩ về câu hỏi của bạn…</p></div> : phase === "answer" ? <div className="grid w-full max-w-md gap-2 sm:grid-cols-2"><button type="button" onClick={onAskAgain} className="rounded-lg border border-amber-100/30 px-3 py-3 text-sm hover:bg-white/10">Nghĩ câu hỏi khác</button><button type="button" onClick={onClose} className="rounded-lg bg-gradient-to-b from-[#7a3c30] to-[#4e221b] px-3 py-3 font-serif text-lg text-[#f5e2b3] hover:brightness-125">Đóng sách</button></div> : <p role="status" className="text-center text-sm text-amber-100/70">Sách đang lật trang…</p>}
      <p className="mt-4 text-xs leading-5 text-amber-100/55">Câu trả lời mô phỏng để gợi mở suy nghĩ; không phải lời tiên tri, lời Phật dạy hay đáp án chắc chắn.</p>
      {closed && <button type="button" onClick={onBack} className="mt-3 text-sm text-amber-200">← Quay lại danh sách</button>}
      <style jsx>{`@keyframes guidanceFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}@keyframes guidanceBreathe{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-10px) scale(1.035)}}`}</style>
    </section>
  </div>;
}
```

## Nối vào `/temple`

Nguồn: `src/game/core/TempleCanvas.tsx`. Chỉ trích các dòng nối trực tiếp tới chức năng sách.

Imports:
```tsx
import { GuidanceBookPanel } from "@/components/temple/GuidanceBookPanel";
import { useGuidanceBook } from "@/features/temple/guidance/useGuidanceBook";
```

Hook và cleanup:
```tsx
const guidance = useGuidanceBook();
guidance.close();
```

Nhánh render:
```tsx
{menuOpen && selectedAction === "guidance" ? (
        <GuidanceBookPanel phase={guidance.phase} answer={guidance.answer} onFlip={guidance.flip} onAskAgain={guidance.askAgain} onClose={closeMenu} onBack={backToMenu} />
) : /* nhánh action tiếp theo */
```

Luồng hiện tại: nút Lật sách → 4,8 giây suy nghĩ → chọn một câu → lật bìa/trang → hiện câu trả lời. Nút Nghĩ câu hỏi khác khởi tạo lượt mới.
