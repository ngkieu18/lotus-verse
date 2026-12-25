const sampleRate = 48000;

type BellPartial = readonly [ratio: number, amp: number, tauSec: number];

const bellPartials: readonly BellPartial[] = [
  [1.0, 1.0, 1.65],
  [2.008, 0.42, 1.05],
  [2.756, 0.24, 0.78],
  [4.072, 0.14, 0.42],
  [5.408, 0.07, 0.24],
];

function createBellBuffer(context: AudioContext, baseHz: number, durationSec: number): AudioBuffer {
  const length = Math.ceil(sampleRate * durationSec);
  const buffer = context.createBuffer(1, length, sampleRate);
  const wave = buffer.getChannelData(0);
  const dt = 1 / sampleRate;
  const fadeStart = length - Math.floor(0.08 * sampleRate);
  let peak = 0.001;

  for (let i = 0; i < length; i++) {
    const t = i * dt;
    const attack = 1 - Math.exp(-t / 0.0045);
    let value = 0;
    for (const [ratio, amp, tau] of bellPartials) {
      value += amp * Math.exp(-t / tau) * Math.sin(2 * Math.PI * baseHz * ratio * t);
    }
    value *= attack;
    if (i >= fadeStart) {
      const u = (i - fadeStart) / (length - fadeStart);
      value *= 0.5 * (1 + Math.cos(Math.PI * u));
    }
    wave[i] = value;
    const absVal = Math.abs(value);
    if (absVal > peak) peak = absVal;
  }

  const norm = 0.9 / peak;
  for (let i = 0; i < length; i++) {
    wave[i] *= norm;
  }
  return buffer;
}

function createIgnitionBuffer(context: AudioContext): AudioBuffer {
  // Tiếng lửa ấm bùng khẽ (sóng tần số thấp tắt mượt, không dùng white noise)
  const durationSec = 0.42;
  const length = Math.ceil(sampleRate * durationSec);
  const buffer = context.createBuffer(1, length, sampleRate);
  const wave = buffer.getChannelData(0);
  const dt = 1 / sampleRate;
  let peak = 0.001;

  for (let i = 0; i < length; i++) {
    const t = i * dt;
    const env = Math.sin(Math.min(1, t / 0.065) * (Math.PI / 2)) * Math.exp(-t / 0.14);
    const val =
      env *
      (0.55 * Math.sin(2 * Math.PI * 118 * t) +
        0.3 * Math.sin(2 * Math.PI * 194 * t + 0.6) +
        0.15 * Math.sin(2 * Math.PI * 648 * t) * Math.exp(-t / 0.055));
    wave[i] = val;
    const absVal = Math.abs(val);
    if (absVal > peak) peak = absVal;
  }

  const norm = 0.85 / peak;
  for (let i = 0; i < length; i++) {
    wave[i] *= norm;
  }
  return buffer;
}

export class IncenseAudio {
  private context: AudioContext | null = null;
  private ignitionBuffer: AudioBuffer | null = null;
  private bowBuffers: AudioBuffer[] = [];
  private plantBuffer: AudioBuffer | null = null;
  private sources = new Map<AudioBufferSourceNode, GainNode>();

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
        this.ignitionBuffer = createIgnitionBuffer(ctx);
        this.bowBuffers = [432, 486, 528].map((hz) => createBellBuffer(ctx, hz, 2.2));
        this.plantBuffer = createBellBuffer(ctx, 648, 2.6);
      }
      if (this.context.state === "suspended") {
        void this.context.resume().catch(() => {});
      }
    } catch {
      // Nghi thức vẫn chạy bình thường khi trình duyệt chặn Web Audio.
    }
  }

  playIgnition() {
    this.trigger(this.ignitionBuffer, 0.24);
  }

  playBowBell(bowIndex: number) {
    const idx = Math.max(0, Math.min(this.bowBuffers.length - 1, bowIndex));
    this.trigger(this.bowBuffers[idx] ?? null, 0.2);
  }

  playPlantChime() {
    this.trigger(this.plantBuffer, 0.26);
  }

  stopAll() {
    for (const [source, gain] of this.sources) {
      source.onended = null;
      try {
        source.stop();
      } catch {
        // Source may have already stopped.
      }
      source.disconnect();
      gain.disconnect();
    }
    this.sources.clear();
  }

  dispose() {
    this.stopAll();
    void this.context?.close().catch(() => {});
    this.context = null;
    this.ignitionBuffer = null;
    this.bowBuffers = [];
    this.plantBuffer = null;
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
      this.sources.set(source, gain);
      source.start(ctx.currentTime);
    } catch {
      // Ignore audio failures gracefully.
    }
  }
}
