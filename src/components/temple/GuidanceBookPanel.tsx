"use client";

import { useEffect, useId, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  THINKING_DURATION_MS,
  type GuidanceBookPhase,
} from "@/features/temple/guidance/useGuidanceBook";
import styles from "./GuidanceBookPanel.module.css";

const THINKING_PROMPTS = [
  "Khép nhẹ đôi mắt… hít một hơi thật sâu.",
  "Nghĩ thầm về điều đang khiến bạn băn khoăn…",
  "Giữ tâm bình lặng… sách sắp mở.",
] as const;

const RING_RADIUS = 56;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const LEAF_COUNT = 7;
const AMBIENT_MOTE_COUNT = 52;
const BURST_COUNT = 78;

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  angle: number;
  radius: number;
  speed: number;
  isBurst: boolean;
  hue: string;
};

type Props = {
  phase: GuidanceBookPhase;
  answer: string | null;
  canSkipThinking: boolean;
  onFlip: () => void;
  onSkipThinking: () => void;
  onAskAgain: () => void;
  onClose: () => void;
  onBack: () => void;
};

function CornerFiligree({ className }: { className: string }) {
  return (
    <svg className={`${styles.cornerSvg} ${className}`} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M2 22V6a4 4 0 0 1 4-4h16" stroke="currentColor" strokeWidth="1.5" />
      <path d="M6 16V9a3 3 0 0 1 3-3h7" stroke="currentColor" strokeWidth="1" opacity="0.72" />
      <circle cx="8.5" cy="8.5" r="1.8" fill="currentColor" />
    </svg>
  );
}

function LotusMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M32 10c5 8 7 15 0 26-7-11-5-18 0-26Z" stroke="currentColor" strokeWidth="1.7" fill="currentColor" fillOpacity="0.14" />
      <path d="M32 36c-9-2-15-9-19-19 10 1 17 6 19 19Z" stroke="currentColor" strokeWidth="1.6" fill="currentColor" fillOpacity="0.1" />
      <path d="M32 36c9-2 15-9 19-19-10 1-17 6-19 19Z" stroke="currentColor" strokeWidth="1.6" fill="currentColor" fillOpacity="0.1" />
      <path d="M32 39c-11 0-19-4-25-11 10-2 19 1 25 11Z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.08" />
      <path d="M32 39c11 0 19-4 25-11-10-2-19 1-25 11Z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.08" />
      <path d="M16 45c6 3 26 3 32 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="32" cy="49.5" r="1.8" fill="currentColor" />
    </svg>
  );
}

const BOKEH_ORBS = [
  { left: "12%", top: "24%", size: 110, delay: "0s" },
  { left: "80%", top: "20%", size: 130, delay: "-2.4s" },
  { left: "18%", top: "74%", size: 96, delay: "-4.1s" },
  { left: "84%", top: "72%", size: 118, delay: "-1.6s" },
  { left: "62%", top: "14%", size: 74, delay: "-5.2s" },
] as const;

export function GuidanceBookPanel({
  phase,
  answer,
  canSkipThinking,
  onFlip,
  onSkipThinking,
  onAskAgain,
  onClose,
  onBack,
}: Props) {
  const closed = phase === "closed";
  const thinking = phase === "thinking";
  const opening = phase === "opening";
  const showingAnswer = phase === "answer";
  const isOpen = opening || showingAnswer;

  const rawId = useId();
  const grainFilterId = useMemo(() => `paper-grain-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`, [rawId]);

  const [promptIndex, setPromptIndex] = useState(0);
  const [boosting, setBoosting] = useState(false);

  const backdropRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ringArcRef = useRef<SVGCircleElement>(null);

  const phaseRef = useRef<GuidanceBookPhase>(phase);
  const boostRef = useRef(false);
  const thinkingStartRef = useRef<number>(0);
  const burstQueuedRef = useRef(false);

  useEffect(() => {
    const previous = phaseRef.current;
    phaseRef.current = phase;

    if (phase === "thinking") {
      thinkingStartRef.current = performance.now();
      setPromptIndex(0);
      if (ringArcRef.current) {
        ringArcRef.current.style.strokeDashoffset = String(RING_CIRCUMFERENCE);
      }
      const t1 = window.setTimeout(() => setPromptIndex(1), 1400);
      const t2 = window.setTimeout(() => setPromptIndex(2), 2800);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }

    if (phase === "opening" && previous !== "opening") {
      burstQueuedRef.current = true;
      boostRef.current = false;
      setBoosting(false);
      if (tiltRef.current) {
        tiltRef.current.style.setProperty("--tilt-x", "0deg");
        tiltRef.current.style.setProperty("--tilt-y", "0deg");
      }
    }

    boostRef.current = false;
    setBoosting(false);
    return undefined;
  }, [phase]);

  // Giữ phím Space trong lúc thinking để tăng hào quang & gia tốc hạt xoáy tụ
  useEffect(() => {
    if (!thinking) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code === "Space") {
        event.preventDefault();
        if (!boostRef.current) {
          boostRef.current = true;
          setBoosting(true);
        }
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.code === "Space") {
        boostRef.current = false;
        setBoosting(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [thinking]);

  // Canvas hạt bụi vàng nền, xoáy tụ trong lúc thinking & bung 78 hạt khi mở sách
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;
    let lastTime = performance.now();

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const palette = ["#ffe6a4", "#f2c66d", "#e6a44e", "#fff3d1"];
    const particles: Particle[] = Array.from({ length: AMBIENT_MOTE_COUNT }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 10,
      vy: -(8 + Math.random() * 14),
      size: 1.1 + Math.random() * 2.2,
      alpha: 0.25 + Math.random() * 0.55,
      life: Math.random() * 10,
      maxLife: 10,
      angle: (i / AMBIENT_MOTE_COUNT) * Math.PI * 2,
      radius: 90 + Math.random() * Math.min(width, height) * 0.34,
      speed: 0.55 + Math.random() * 0.9,
      isBurst: false,
      hue: palette[i % palette.length],
    }));

    const spawnBurst = () => {
      const cx = width * 0.5;
      const cy = height * 0.48;
      for (let i = 0; i < BURST_COUNT; i++) {
        const angle = (i / BURST_COUNT) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
        const speed = 110 + Math.random() * 270;
        particles.push({
          x: cx + (Math.random() - 0.5) * 18,
          y: cy + (Math.random() - 0.5) * 18,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 24,
          size: 1.6 + Math.random() * 2.9,
          alpha: 0.95,
          life: 0,
          maxLife: 0.72 + Math.random() * 0.65,
          angle,
          radius: 0,
          speed: 0,
          isBurst: true,
          hue: palette[i % palette.length],
        });
      }
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const currentPhase = phaseRef.current;
      const isBoost = boostRef.current;

      if (currentPhase === "thinking" && ringArcRef.current) {
        const elapsed = now - thinkingStartRef.current;
        const progress = Math.min(1, Math.max(0, elapsed / THINKING_DURATION_MS));
        ringArcRef.current.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - progress));
      }

      if (burstQueuedRef.current) {
        burstQueuedRef.current = false;
        spawnBurst();
      }

      ctx.clearRect(0, 0, width, height);
      const cx = width * 0.5;
      const cy = height * 0.48;

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        if (p.isBurst) {
          p.life += dt;
          if (p.life >= p.maxLife) {
            particles.splice(i, 1);
            continue;
          }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= 0.96;
          p.vy = p.vy * 0.96 + 22 * dt;
          const fade = 1 - p.life / p.maxLife;
          ctx.globalAlpha = fade * p.alpha;
          ctx.fillStyle = p.hue;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (0.4 + fade * 0.7), 0, Math.PI * 2);
          ctx.fill();
          continue;
        }

        if (currentPhase === "thinking") {
          const swirlSpeed = isBoost ? 2.15 : 1.05;
          const pullRate = isBoost ? 105 : 54;
          p.angle += p.speed * swirlSpeed * dt;
          p.radius -= pullRate * dt;
          if (p.radius < 22) {
            p.radius = Math.min(width, height) * (0.28 + Math.random() * 0.22);
            p.angle = Math.random() * Math.PI * 2;
          }
          p.x += (cx + Math.cos(p.angle) * p.radius - p.x) * Math.min(1, dt * 4.5);
          p.y += (cy + Math.sin(p.angle) * p.radius * 0.85 - p.y) * Math.min(1, dt * 4.5);
          ctx.globalAlpha = Math.min(1, p.alpha * (isBoost ? 1.45 : 1.15));
        } else {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.y < -12) {
            p.y = height + 12;
            p.x = Math.random() * width;
          }
          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;
          ctx.globalAlpha = p.alpha;
        }

        ctx.fillStyle = p.hue;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!tiltRef.current || isOpen) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    tiltRef.current.style.setProperty("--tilt-x", `${(-ny * 7).toFixed(2)}deg`);
    tiltRef.current.style.setProperty("--tilt-y", `${(nx * 9).toFixed(2)}deg`);
  };

  const handlePointerLeave = () => {
    if (tiltRef.current) {
      tiltRef.current.style.setProperty("--tilt-x", "0deg");
      tiltRef.current.style.setProperty("--tilt-y", "0deg");
    }
    if (boostRef.current) {
      boostRef.current = false;
      setBoosting(false);
    }
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!thinking) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest("button")) return;
    boostRef.current = true;
    setBoosting(true);
  };

  const handlePointerUp = () => {
    if (boostRef.current) {
      boostRef.current = false;
      setBoosting(false);
    }
  };

  const words = useMemo(() => (answer ? answer.split(" ") : []), [answer]);
  const sealDelayMs = Math.min(980, words.length * 65 + 140);

  return (
    <div
      ref={backdropRef}
      className={styles.backdrop}
      role="presentation"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Đốm nến bokeh ấm */}
      <div className={styles.bokehLayer} aria-hidden="true">
        {BOKEH_ORBS.map((orb, idx) => (
          <span
            key={idx}
            className={styles.bokeh}
            style={{
              left: orb.left,
              top: orb.top,
              width: orb.size,
              height: orb.size,
              animationDelay: orb.delay,
            }}
          />
        ))}
      </div>

      {/* Vòng mandala vàng xoay nền */}
      <svg
        className={`${styles.mandalaBackdrop} ${thinking ? styles.mandalaBackdropThinking : ""} ${boosting ? styles.mandalaBackdropBoosting : ""}`}
        viewBox="0 0 400 400"
        fill="none"
        aria-hidden="true"
      >
        <g className={styles.mandalaOuter}>
          <circle cx="200" cy="200" r="186" stroke="#f0c878" strokeWidth="1" strokeDasharray="4 8" />
          <circle cx="200" cy="200" r="168" stroke="#f0c878" strokeWidth="0.9" opacity="0.7" />
          {Array.from({ length: 16 }, (_, i) => (
            <path
              key={i}
              d="M200 18 Q214 48 200 66 Q186 48 200 18Z"
              stroke="#f0c878"
              strokeWidth="0.9"
              opacity="0.58"
              transform={`rotate(${i * 22.5} 200 200)`}
            />
          ))}
        </g>
        <g className={styles.mandalaInner}>
          <circle cx="200" cy="200" r="126" stroke="#f0c878" strokeWidth="1" strokeDasharray="2 6" />
          <circle cx="200" cy="200" r="96" stroke="#f0c878" strokeWidth="0.8" opacity="0.65" />
          {Array.from({ length: 8 }, (_, i) => (
            <circle
              key={i}
              cx="200"
              cy="74"
              r="3"
              fill="#f6d890"
              opacity="0.75"
              transform={`rotate(${i * 45} 200 200)`}
            />
          ))}
        </g>
      </svg>

      {/* Lớp hạt bụi vàng / xoáy tụ / bung tia */}
      <canvas ref={canvasRef} className={styles.particleCanvas} aria-hidden="true" />

      {/* Header */}
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>LotusVerse · Trải nghiệm mô phỏng</p>
          <h2 id="guidance-title" className={styles.title}>
            Vị Thần Của Những Quyết Định
          </h2>
        </div>
        <button type="button" onClick={onClose} aria-label="Đóng sách" className={styles.closeBtn}>
          ×
        </button>
      </header>

      {/* Sân khấu cuốn sách 3D */}
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="guidance-title"
        className={styles.stage}
      >
        <div
          className={`${styles.haloGlow} ${thinking ? styles.haloGlowThinking : ""} ${boosting ? styles.haloGlowBoosting : ""}`}
          aria-hidden="true"
        />

        {thinking && (
          <div className={styles.rippleLayer} aria-hidden="true">
            <span className={styles.breathRipple} />
            <span className={`${styles.breathRipple} ${styles.breathRipple2}`} />
            <span className={`${styles.breathRipple} ${styles.breathRipple3}`} />
          </div>
        )}

        {opening && <span className={styles.shockwave} aria-hidden="true" />}

        <div
          ref={tiltRef}
          className={`${styles.tiltFrame} ${thinking ? styles.tiltFrameThinking : ""} ${isOpen ? styles.tiltFrameOpen : ""}`}
        >
          <div className={`${styles.bookWrap} ${isOpen ? styles.bookWrapOpen : ""}`}>
            <div className={styles.backBoard} aria-hidden="true" />
            <div className={styles.pageEdgeStack} aria-hidden="true" />
            <div className={`${styles.ribbon} ${isOpen ? styles.ribbonOpen : ""}`} aria-hidden="true" />

            {/* Trang phải cố định */}
            <div className={styles.pageRight}>
              <svg className={styles.pageGrain} aria-hidden="true">
                <filter id={grainFilterId}>
                  <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
                  <feColorMatrix type="saturate" values="0" />
                </filter>
                <rect width="100%" height="100%" filter={`url(#${grainFilterId})`} opacity="0.5" />
              </svg>
              <div className={styles.pageInnerBorder} aria-hidden="true" />

              {opening ? (
                <p role="status" className={styles.openingStatusText}>
                  Đang mở sách…
                </p>
              ) : showingAnswer && answer ? (
                <>
                  <p className={styles.answerEyebrow}>Một gợi ý để suy ngẫm</p>
                  <span className={styles.answerDivider} aria-hidden="true" />
                  <p role="status" className={styles.answerText}>
                    {words.map((word, idx) => (
                      <span
                        key={`${word}-${idx}`}
                        className={styles.answerWord}
                        style={{ animationDelay: `${idx * 65}ms` }}
                      >
                        {word}
                        {idx < words.length - 1 ? "\u00A0" : ""}
                      </span>
                    ))}
                  </p>
                  <span
                    className={styles.sealStamp}
                    style={{ animationDelay: `${sealDelayMs}ms` }}
                    aria-hidden="true"
                  >
                    TÂM
                  </span>
                </>
              ) : null}
            </div>

            {/* 7 lá giấy bay lật tầng khi mở sách */}
            {opening &&
              Array.from({ length: LEAF_COUNT }, (_, i) => (
                <div
                  key={`leaf-${i}`}
                  className={styles.flipLeaf}
                  style={{
                    zIndex: 18 - i,
                    animationDelay: `${90 + i * 80}ms`,
                  }}
                  aria-hidden="true"
                />
              ))}

            {/* Bìa trước xoay -180deg để lộ trang trái "Khoảnh khắc tĩnh tâm" */}
            <div className={`${styles.coverPivot} ${isOpen ? styles.coverPivotOpen : ""}`}>
              <div className={styles.coverFront}>
                <div className={styles.spine} aria-hidden="true">
                  <span className={styles.spineBand} />
                  <span className={styles.spineBand} />
                  <span className={styles.spineBand} />
                  <span className={styles.spineBand} />
                  <span className={styles.spineBand} />
                </div>
                <div className={styles.foilSheen} aria-hidden="true" />
                <div className={styles.coverFrame} aria-hidden="true" />
                <CornerFiligree className={styles.cornerTL} />
                <CornerFiligree className={styles.cornerTR} />
                <CornerFiligree className={styles.cornerBL} />
                <CornerFiligree className={styles.cornerBR} />

                <div className={styles.emblemWrap}>
                  <svg className={styles.progressRingSvg} viewBox="0 0 136 136" aria-hidden="true">
                    <circle className={styles.progressTrack} cx="68" cy="68" r={RING_RADIUS} />
                    <circle
                      ref={ringArcRef}
                      className={styles.progressArc}
                      cx="68"
                      cy="68"
                      r={RING_RADIUS}
                      strokeDasharray={RING_CIRCUMFERENCE}
                      strokeDashoffset={thinking ? RING_CIRCUMFERENCE : RING_CIRCUMFERENCE}
                      opacity={thinking ? 1 : 0}
                    />
                  </svg>

                  <button
                    type="button"
                    onClick={onFlip}
                    disabled={!closed}
                    aria-label="Chạm ấn sen để lật sách"
                    className={`${styles.emblemBtn} ${thinking ? styles.emblemBtnThinking : ""}`}
                  >
                    <LotusMark />
                  </button>
                </div>

                <p className={styles.coverCaption}>
                  {thinking ? "Đang tĩnh tâm…" : "Quyết Định"}
                </p>
              </div>

              <div className={styles.coverInner}>
                <div className={styles.leftInnerBorder} aria-hidden="true" />
                <LotusMark className={styles.leftLotus} />
                <p className={styles.leftTitle}>Khoảnh khắc tĩnh tâm</p>
                <p className={styles.leftNote}>
                  Lắng nghe trực giác của mình trước khi chọn bước tiếp theo.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Thông điệp hướng dẫn & nút thao tác */}
      <footer className={styles.footer}>
        <div className={styles.promptBox}>
          {closed ? (
            <>
              <p className={styles.promptPrimary}>Hãy nghĩ thầm về câu hỏi của bạn.</p>
              <p className={styles.promptSecondary}>Khi sẵn sàng, hãy lật sách.</p>
            </>
          ) : thinking ? (
            <>
              <p key={promptIndex} role="status" className={styles.promptPrimary}>
                {THINKING_PROMPTS[promptIndex]}
              </p>
              <p className={styles.holdHint}>Giữ chuột hoặc phím Space để lắng nghe sâu hơn</p>
            </>
          ) : opening ? (
            <p role="status" className={styles.promptSecondary}>
              Vui lòng đợi sách mở…
            </p>
          ) : null}
        </div>

        {closed ? (
          <button type="button" onClick={onFlip} className={styles.primaryBtn}>
            Lật sách
          </button>
        ) : thinking ? (
          canSkipThinking ? (
            <button type="button" onClick={onSkipThinking} className={styles.skipLink}>
              Mở sách ngay →
            </button>
          ) : (
            <div style={{ height: 30 }} aria-hidden="true" />
          )
        ) : showingAnswer ? (
          <div className={styles.answerActions}>
            <button type="button" onClick={onAskAgain} className={styles.secondaryBtn}>
              Nghĩ câu hỏi khác
            </button>
            <button type="button" onClick={onClose} className={styles.answerPrimaryBtn}>
              Đóng sách
            </button>
          </div>
        ) : (
          <div style={{ height: 42 }} aria-hidden="true" />
        )}

        <p className={styles.disclaimer}>
          Câu trả lời mô phỏng để gợi mở suy nghĩ; không phải lời tiên tri, lời Phật dạy hay đáp án chắc chắn.
        </p>

        {closed && (
          <button type="button" onClick={onBack} className={styles.backLink}>
            ← Quay lại danh sách
          </button>
        )}
      </footer>
    </div>
  );
}
