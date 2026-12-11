const sampleRate = 48000;
const sampleCount = Math.floor(sampleRate * 0.24);

function bandpass(input: Float32Array, frequency: number, q: number) {
  const output = new Float32Array(input.length);
  const w = 2 * Math.PI * frequency / sampleRate;
  const alpha = Math.sin(w) / (2 * q);
  const b = alpha / (1 + alpha);
  const a1 = -2 * Math.cos(w) / (1 + alpha);
  const a2 = (1 - alpha) / (1 + alpha);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < input.length; i++) {
    const x = input[i];
    const y = b * x - b * x2 - a1 * y1 - a2 * y2;
    output[i] = y;
    x2 = x1; x1 = x; y2 = y1; y1 = y;
  }
  return output;
}

function synthesize(variant: number) {
  const dry = new Float32Array(sampleCount);
  const impact = new Float32Array(sampleCount);
  const cavity = new Float32Array(sampleCount);
  let seed = 88412 + variant * 777;
  const noise = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2147483648 - 1;
  };
  for (let i = 0; i < Math.floor(0.018 * sampleRate); i++) {
    const t = i / sampleRate;
    impact[i] = noise() * Math.exp(-t / 0.0042);
    cavity[i] = noise() * Math.sin(Math.min(1, t / 0.0015) * Math.PI / 2) * Math.exp(-t / 0.0068);
  }
  const knockMid = bandpass(impact, 1450, 2.4);
  const knockHigh = bandpass(impact, 2350, 2.8);
  const airLow = bandpass(cavity, 350, 8.5);
  const airWall = bandpass(cavity, 1.53 * 350, 7);
  const airHigh = bandpass(cavity, 2.18 * 350, 6.5);
  let sub = 0, low = 0, wall = 0, high = 0, upper = 0, crown = 0;
  const step = 2 * Math.PI / sampleRate;
  const crisp = 0.58;
  for (let i = 0; i < sampleCount; i++) {
    const t = i / sampleRate;
    const gate = Math.exp(-Math.pow(t / 0.105, 2.2));
    const pulseWidth = 0.00145 - crisp * 0.00035;
    const pulse = t < pulseWidth ? (0.38 + crisp * 0.28) * Math.sin(Math.PI * t / pulseWidth) : 0;
    crown += (1060 + crisp * 160) * (1 + 0.08 * Math.exp(-t / 0.0018)) * step;
    sub += 0.53 * 350 * (1 + 0.06 * Math.exp(-t / 0.0025)) * step;
    low += 350 * (1 + 0.055 * Math.exp(-t / 0.0032)) * step;
    wall += 1.53 * 350 * (1 + 0.035 * Math.exp(-t / 0.0025)) * step;
    high += 2.18 * 350 * (1 + 0.03 * Math.exp(-t / 0.0022)) * step;
    upper += 2.88 * 350 * step;
    const attack = 1 - Math.exp(-t / 0.00055);
    const grain = (knockMid[i] * 1.65 + knockHigh[i] * (0.95 + crisp * 0.85)) * (0.55 + crisp * 0.65);
    const air = (airLow[i] * 3.4 * Math.exp(-t / 0.018)
      + airWall[i] * 2.3 * Math.exp(-t / 0.013)
      + airHigh[i] * 2.9 * Math.exp(-t / 0.012)) * gate;
    dry[i] = pulse + (0.18 + crisp * 0.24) * Math.exp(-t / 0.0052) * Math.sin(crown)
      + grain + 0.34 * attack * Math.exp(-t / 0.0085) * Math.sin(sub)
      + 0.82 * attack * Math.exp(-t / 0.0225) * gate * Math.sin(low)
      + 0.44 * attack * Math.exp(-t / 0.0122) * gate * Math.sin(wall + 0.35)
      + (0.52 + crisp * 0.16) * attack * Math.exp(-t / 0.0142) * gate * Math.sin(high + 0.72)
      + (0.18 + crisp * 0.16) * attack * Math.exp(-t / 0.0065) * gate * Math.sin(upper + 1.15)
      + air;
  }
  const cutoff = 2450 + crisp * 850;
  const alpha = (1 / sampleRate) / (1 / (2 * Math.PI * cutoff) + 1 / sampleRate);
  for (let pass = 0; pass < 2; pass++) {
    let previous = 0;
    for (let i = 0; i < sampleCount; i++) {
      previous += alpha * (dry[i] - previous);
      dry[i] = previous;
    }
  }
  let peak = 0.001;
  const delay = Math.floor(0.00115 * sampleRate);
  for (let i = 0; i < sampleCount; i++) {
    const value = dry[i] + (i >= delay ? 0.16 * dry[i - delay] : 0);
    dry[i] = Math.tanh(value * 1.42 + (value > 0 ? 0.06 * value * value : 0));
    peak = Math.max(peak, Math.abs(dry[i]));
  }
  const left = new Float32Array(sampleCount);
  const right = new Float32Array(sampleCount);
  const taps = [[7.5, 0.42, 0.30], [16.5, -0.26, 0.34], [29, 0.18, -0.20]];
  let stereoPeak = 0.001;
  for (let i = 0; i < sampleCount; i++) {
    let l = dry[i] * 0.94 / peak;
    let r = l;
    for (const [ms, gainL, gainR] of taps) {
      const index = i - Math.floor(ms * sampleRate / 1000);
      if (index >= 0) {
        l += dry[index] * gainL * 0.06 * 0.94 / peak;
        r += dry[index] * gainR * 0.06 * 0.94 / peak;
      }
    }
    left[i] = l; right[i] = r;
    stereoPeak = Math.max(stereoPeak, Math.abs(l), Math.abs(r));
  }
  for (let i = 0; i < sampleCount; i++) {
    left[i] *= 0.94 / stereoPeak;
    right[i] *= 0.94 / stereoPeak;
  }
  return { left, right };
}

export class WoodenFishAudio {
  private context: AudioContext | null = null;
  private buffers: AudioBuffer[] = [];
  private sources = new Set<AudioBufferSourceNode>();

  async strike() {
    const AudioCtor = globalThis.AudioContext;
    if (!AudioCtor) return;
    try {
      if (!this.context) {
        this.context = new AudioCtor({ sampleRate });
        this.buffers = [0, 1].map(variant => {
          const { left, right } = synthesize(variant);
          const buffer = this.context!.createBuffer(2, sampleCount, sampleRate);
          buffer.getChannelData(0).set(left);
          buffer.getChannelData(1).set(right);
          return buffer;
        });
      }
      if (this.context.state === "suspended") await this.context.resume();
      if (!this.buffers.length) return;
      const source = this.context.createBufferSource();
      source.buffer = this.buffers[Math.floor(Math.random() * this.buffers.length)];
      source.playbackRate.value = 0.985 + Math.random() * 0.03;
      const gain = this.context.createGain();
      gain.gain.value = 0.9 + Math.random() * 0.06;
      source.connect(gain);
      gain.connect(this.context.destination);
      source.onended = () => { source.disconnect(); gain.disconnect(); this.sources.delete(source); };
      this.sources.add(source);
      source.start(this.context.currentTime + 0.12);
    } catch {
      // Gameplay remains available when Web Audio is blocked or unsupported.
    }
  }

  dispose() {
    for (const source of this.sources) {
      source.onended = null;
      try { source.stop(); } catch { /* Source may have already ended. */ }
      source.disconnect();
    }
    this.sources.clear();
    void this.context?.close();
    this.context = null;
    this.buffers = [];
  }
}
