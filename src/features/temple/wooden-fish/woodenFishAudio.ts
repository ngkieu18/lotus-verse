const sampleRate = 48000;
const durationSeconds = 0.22;
const sampleCount = Math.floor(sampleRate * durationSeconds);

// Tần số hốc bụng cơ bản F1 (Hz):
// 245 = Mõ Đại 8 Tay | 305 = Mõ Trung 6 Tay | 365 = Mõ 5 Tay (mặc định) | 450 = Mõ Tiểu
const baseF1Hz = 365;

type MokugyoMode = readonly [
  freqHz: number,
  qFactor: number,
  gain: number,
  phaseRad: number,
  pitchDrop: number,
];

function synthesizeMokugyo(variant: number): { left: Float32Array; right: Float32Array } {
  const dt = 1 / sampleRate;

  // Độ lệch tự nhiên giữa 4 biến thể gõ để tụng kinh liên tục không bị lặp máy móc
  const variantOffset = variant - 1.5;
  const pitch = 1 + variantOffset * 0.008;
  const firmness = 1 + ((variant & 1) - 0.5) * 0.05;

  // Mô hình âm học JASA Coupled Bass-Reflex của mõ gỗ khoét rỗng (0% white noise):
  // - F1 & F2 = 1.15 * F1: cặp cộng hưởng kép bầu khí & vỏ gỗ tạo phách rỗng ấm đặc trưng
  // - F3 = 2.54 * F1: dao động hai môi gỗ trên/dưới (formant thứ hai của âm "CỐC")
  // - F4 = 3.72 * F1: âm vòm gỗ mít dày tại điểm dùi gõ (tắt nhanh tạo tiếng "C-" đầu)
  // - F0 = 0.50 * F1: độ đầm khối gỗ đặt trên đệm vải
  const f1 = baseF1Hz * pitch;
  const modes: readonly MokugyoMode[] = [
    [f1 * 0.5, 4.5, 0.22, 0.0, 0.025],
    [f1, 21.0, 1.0, 0.0, 0.015],
    [f1 * 1.15, 22.0, 0.92, 0.35, 0.014],
    [f1 * 2.54, 12.5, 0.76 * firmness, 0.1, 0.012],
    [f1 * 3.72, 7.0, 0.42 * firmness, 0.2, 0.008],
  ];

  const modeCount = modes.length;
  const stateCos = new Float64Array(modeCount);
  const stateSin = new Float64Array(modeCount);
  const freqs = modes.map((m) => m[0]);
  const gammas = modes.map((m) => (Math.PI * m[0]) / m[1]);
  const gains = modes.map((m) => m[2]);
  const phaseCos = modes.map((m) => Math.cos(m[3]));
  const phaseSin = modes.map((m) => Math.sin(m[3]));
  const pitchDrops = modes.map((m) => m[4]);

  // Xung lực Hertzian mượt của đầu dùi bầu gỗ tròn (1.35 ms)
  const contactTime = 0.00135 / firmness;
  const invImpulse = 1 / (0.5 * contactTime);

  const dry = new Float32Array(sampleCount);
  const fadeStart = sampleCount - Math.floor(0.012 * sampleRate);
  let dryPeak = 0.001;

  for (let i = 0; i < sampleCount; i++) {
    const t = i * dt;
    let force = 0;
    if (t < contactTime) {
      const s = Math.sin((Math.PI * t) / contactTime);
      force = s * s;
    }

    const drive = force * invImpulse * dt;
    const pitchEnv = Math.exp(-t / 0.0022);

    let modalSum = 0;
    for (let m = 0; m < modeCount; m++) {
      const instantFreq = freqs[m] * (1 + pitchDrops[m] * pitchEnv);
      const radius = Math.exp(-gammas[m] * dt);
      const theta = 2 * Math.PI * instantFreq * dt;
      const cs = Math.cos(theta);
      const sn = Math.sin(theta);

      const prevCos = stateCos[m];
      const prevSin = stateSin[m];
      const nextCos = radius * (prevCos * cs - prevSin * sn) + drive * phaseCos[m];
      const nextSin = radius * (prevCos * sn + prevSin * cs) + drive * phaseSin[m];
      stateCos[m] = nextCos;
      stateSin[m] = nextSin;

      modalSum += (nextCos * 0.32 + nextSin * 0.92) * gains[m];
    }

    let sample = modalSum + force * 0.18;
    if (i >= fadeStart) {
      const u = (i - fadeStart) / (sampleCount - fadeStart);
      sample *= 0.5 * (1 + Math.cos(Math.PI * u));
    }

    dry[i] = sample;
    const absVal = Math.abs(sample);
    if (absVal > dryPeak) dryPeak = absVal;
  }

  // Phản xạ sớm rất ngắn (< 14 ms) tạo độ nổi không gian 3D mà không gây đuôi vang chuông
  const left = new Float32Array(sampleCount);
  const right = new Float32Array(sampleCount);
  const earlyTaps: ReadonlyArray<readonly [delayMs: number, gainL: number, gainR: number]> = [
    [0.18, 0.05, -0.035],
    [6.2, 0.028, 0.018],
    [13.8, -0.015, 0.02],
  ];

  const invDryPeak = 1 / dryPeak;
  let stereoPeak = 0.001;

  for (let i = 0; i < sampleCount; i++) {
    let l = dry[i] * invDryPeak;
    let r = l;
    for (const [delayMs, gainL, gainR] of earlyTaps) {
      const idx = i - Math.floor((delayMs * sampleRate) / 1000);
      if (idx >= 0) {
        const tap = dry[idx] * invDryPeak;
        l += tap * gainL;
        r += tap * gainR;
      }
    }
    left[i] = l;
    right[i] = r;
    const maxCh = Math.max(Math.abs(l), Math.abs(r));
    if (maxCh > stereoPeak) stereoPeak = maxCh;
  }

  const norm = 0.94 / stereoPeak;
  for (let i = 0; i < sampleCount; i++) {
    left[i] *= norm;
    right[i] *= norm;
  }

  return { left, right };
}

export class WoodenFishAudio {
  private context: AudioContext | null = null;
  private buffers: AudioBuffer[] = [];
  private sources = new Set<AudioBufferSourceNode>();
  private lastVariant = -1;

  prime() {
    const AudioCtor = globalThis.AudioContext;
    if (!AudioCtor) return;
    try {
      if (!this.context) {
        let ctx: AudioContext;
        try {
          ctx = new AudioCtor({ sampleRate });
        } catch {
          ctx = new AudioCtor();
        }
        this.context = ctx;
        this.buffers = [0, 1, 2, 3].map((variant) => {
          const { left, right } = synthesizeMokugyo(variant);
          const buffer = ctx.createBuffer(2, sampleCount, sampleRate);
          buffer.getChannelData(0).set(left);
          buffer.getChannelData(1).set(right);
          return buffer;
        });
      }
      if (this.context.state === "suspended") {
        void this.context.resume().catch(() => {});
      }
    } catch {
      // Browser audio may be unavailable; visual gameplay continues.
    }
  }

  strike() {
    try {
      const ctx = this.context;
      if (!ctx || !this.buffers.length) return;
      if (ctx.state === "suspended") {
        void ctx.resume().catch(() => {});
      }

      let index = Math.floor(Math.random() * this.buffers.length);
      if (this.buffers.length > 1 && index === this.lastVariant) {
        index = (index + 1 + Math.floor(Math.random() * (this.buffers.length - 1))) % this.buffers.length;
      }
      this.lastVariant = index;

      const source = ctx.createBufferSource();
      source.buffer = this.buffers[index];
      source.playbackRate.value = 0.988 + Math.random() * 0.024;

      const gain = ctx.createGain();
      gain.gain.value = 0.9 + Math.random() * 0.06;

      source.connect(gain);
      gain.connect(ctx.destination);
      source.onended = () => {
        source.disconnect();
        gain.disconnect();
        this.sources.delete(source);
      };
      this.sources.add(source);
      source.start(ctx.currentTime);
    } catch {
      // Gameplay remains available when Web Audio is blocked or unsupported.
    }
  }

  dispose() {
    for (const source of this.sources) {
      source.onended = null;
      try {
        source.stop();
      } catch {
        // Source may have already ended.
      }
      source.disconnect();
    }
    this.sources.clear();
    void this.context?.close().catch(() => {});
    this.context = null;
    this.buffers = [];
    this.lastVariant = -1;
  }
}
