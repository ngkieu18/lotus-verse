const SAMPLE_RATE = 48000;

type SingingBowlPartial = readonly [freqHz: number, amp: number, tauSec: number];

function buildBowlBuffer(
  context: AudioContext,
  partials: readonly SingingBowlPartial[],
  durationSec: number,
): AudioBuffer {
  const length = Math.ceil(SAMPLE_RATE * durationSec);
  const buffer = context.createBuffer(1, length, SAMPLE_RATE);
  const data = buffer.getChannelData(0);
  const dt = 1 / SAMPLE_RATE;
  const fadeStart = length - Math.floor(0.14 * SAMPLE_RATE);
  let peak = 0.001;

  for (let i = 0; i < length; i++) {
    const t = i * dt;
    const attack = 1 - Math.exp(-t / 0.022);
    let sample = 0;
    for (const [freqHz, amp, tauSec] of partials) {
      sample += amp * Math.exp(-t / tauSec) * Math.sin(2 * Math.PI * freqHz * t);
    }
    sample *= attack;
    if (i >= fadeStart) {
      const u = (i - fadeStart) / (length - fadeStart);
      sample *= 0.5 * (1 + Math.cos(Math.PI * u));
    }
    data[i] = sample;
    const absVal = Math.abs(sample);
    if (absVal > peak) peak = absVal;
  }

  const norm = 0.88 / peak;
  for (let i = 0; i < length; i++) {
    data[i] *= norm;
  }
  return buffer;
}

function buildParchmentRustleBuffer(context: AudioContext): AudioBuffer {
  const durationSec = 0.92;
  const length = Math.ceil(SAMPLE_RATE * durationSec);
  const buffer = context.createBuffer(1, length, SAMPLE_RATE);
  const data = buffer.getChannelData(0);
  const dt = 1 / SAMPLE_RATE;

  let seed = 0x4c565253;
  const nextNoise = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2147483648 - 1;
  };

  // 7 nhịp lật giấy nhẹ khớp đúng 7 lá giấy bay qua từ phải sang trái
  const leafStarts = [0.06, 0.14, 0.22, 0.30, 0.38, 0.46, 0.54];
  let lp = 0;
  let hp = 0;
  let peak = 0.001;

  for (let i = 0; i < length; i++) {
    const t = i * dt;
    let env = 0;
    for (let k = 0; k < leafStarts.length; k++) {
      const local = t - leafStarts[k];
      if (local >= 0 && local < 0.22) {
        const u = local / 0.22;
        env += Math.sin(Math.PI * u) * (0.42 + (k % 3) * 0.12);
      }
    }

    const white = nextNoise();
    // Lọc dải trung-cao mềm để tạo tiếng sột soạt giấy cổ, tránh xì chói tai
    lp += 0.28 * (white - lp);
    const band = lp - hp;
    hp += 0.095 * (lp - hp);

    const sample = band * env;
    data[i] = sample;
    const absVal = Math.abs(sample);
    if (absVal > peak) peak = absVal;
  }

  const norm = 0.72 / peak;
  for (let i = 0; i < length; i++) {
    data[i] *= norm;
  }
  return buffer;
}

export class GuidanceAudio {
  private context: AudioContext | null = null;
  private thinkingBowl: AudioBuffer | null = null;
  private openChord: AudioBuffer | null = null;
  private pageRustle: AudioBuffer | null = null;
  private sources = new Set<AudioBufferSourceNode>();

  prime() {
    const AudioCtor = globalThis.AudioContext;
    if (!AudioCtor) return;
    try {
      if (!this.context) {
        let ctx: AudioContext;
        try {
          ctx = new AudioCtor({ sampleRate: SAMPLE_RATE });
        } catch {
          ctx = new AudioCtor();
        }
        this.context = ctx;
        this.thinkingBowl = buildBowlBuffer(
          ctx,
          [
            [432, 1.0, 2.5],
            [868, 0.22, 1.45],
            [1188, 0.09, 0.85],
          ],
          3.6,
        );
        this.openChord = buildBowlBuffer(
          ctx,
          [
            [432, 0.72, 2.8],
            [648, 0.52, 2.4],
            [864, 0.34, 1.9],
            [1296, 0.12, 1.2],
          ],
          3.8,
        );
        this.pageRustle = buildParchmentRustleBuffer(ctx);
      }
      if (this.context.state === "suspended") {
        void this.context.resume().catch(() => {});
      }
    } catch {
      // Nghi thức vẫn chạy bình thường khi trình duyệt chặn Web Audio.
    }
  }

  playThinkingBowl() {
    this.trigger(this.thinkingBowl, 0.16);
  }

  playOpenSequence() {
    this.trigger(this.pageRustle, 0.1);
    this.trigger(this.openChord, 0.18);
  }

  stopAll() {
    for (const source of this.sources) {
      source.onended = null;
      try {
        source.stop();
      } catch {
        // Source đã kết thúc trước đó.
      }
      source.disconnect();
    }
    this.sources.clear();
  }

  dispose() {
    this.stopAll();
    void this.context?.close().catch(() => {});
    this.context = null;
    this.thinkingBowl = null;
    this.openChord = null;
    this.pageRustle = null;
  }

  private trigger(buffer: AudioBuffer | null, volume: number) {
    const ctx = this.context;
    if (!ctx || !buffer) return;
    try {
      if (ctx.state === "suspended") {
        void ctx.resume().catch(() => {});
      }
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      source.buffer = buffer;
      gain.gain.value = volume;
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
      // Bỏ qua lỗi phát âm thanh nếu bị trình duyệt hạn chế.
    }
  }
}
