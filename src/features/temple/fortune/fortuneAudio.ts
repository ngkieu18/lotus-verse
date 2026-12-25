const bambooBaseFreqs = [940, 1610, 2580, 3820] as const;
const bambooBaseTaus = [0.0038, 0.0028, 0.0019, 0.0011] as const;
const bambooBaseWeights = [0.55, 0.85, 0.65, 0.38] as const;

const cupModes: ReadonlyArray<readonly [freqHz: number, qFactor: number, gain: number]> = [
  [365, 6.5, 0.55],
  [725, 6.0, 0.45],
  [1180, 5.0, 0.25],
];

type TrayBounce = readonly [
  timeSec: number,
  amplitude: number,
  pitch: number,
  hitPos: number,
];

function createShakeBuffer(context: AudioContext, variant: number): AudioBuffer {
  const rate = context.sampleRate;
  const durationSec = 0.165;
  const length = Math.ceil(rate * durationSec);
  const buffer = context.createBuffer(1, length, rate);
  const out = buffer.getChannelData(0);
  const dt = 1 / rate;

  let seed = (0x517cc1b7 + variant * 98317) >>> 0;
  const rand01 = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // 1. Tiếng đáy bó xăm dội nhẹ vào lòng ống gỗ rỗng (~20–30 ms)
  const cupStart = Math.floor((0.02 + rand01() * 0.01) * rate);
  const cupLen = Math.min(length - cupStart, Math.floor(0.045 * rate));
  const cupContact = 0.0011;
  const invCupImpulse = 1 / (0.5 * cupContact);
  const cupCos = new Float64Array(cupModes.length);
  const cupSin = new Float64Array(cupModes.length);

  for (let k = 0; k < cupLen; k++) {
    const tk = k * dt;
    let force = 0;
    if (tk < cupContact) {
      const s = Math.sin((Math.PI * tk) / cupContact);
      force = s * s;
    }
    const drive = force * invCupImpulse * dt;
    let cupVal = 0;

    for (let m = 0; m < cupModes.length; m++) {
      const [freq, q, gain] = cupModes[m];
      const r = Math.exp(-((Math.PI * freq) / q) * dt);
      const th = 2 * Math.PI * freq * dt;
      const cs = Math.cos(th);
      const sn = Math.sin(th);
      const c0 = cupCos[m];
      const s0 = cupSin[m];
      cupCos[m] = r * (c0 * cs - s0 * sn) + drive;
      cupSin[m] = r * (c0 * sn + s0 * cs);
      cupVal += (cupCos[m] * 0.3 + cupSin[m] * 0.9) * gain;
    }
    out[cupStart + k] += cupVal * 0.42;
  }

  // 2. Chuỗi 14 thẻ tre già va chạm lệch nhịp tự nhiên (0% white noise)
  const stickCount = 14;
  const stickContact = 0.00038;
  const invStickImpulse = 1 / (0.5 * stickContact);

  for (let s = 0; s < stickCount; s++) {
    let hitTime: number;
    let amp: number;

    if (s < 2) {
      hitTime = 0.003 + s * 0.007 + rand01() * 0.004;
      amp = 0.26 + rand01() * 0.18;
    } else if (s < 11) {
      const u = (s - 2) / 9;
      hitTime = 0.017 + Math.pow(u, 1.15) * 0.048 + (rand01() - 0.5) * 0.004;
      amp = (0.62 + rand01() * 0.38) * (1 - 0.28 * u);
    } else {
      const u = (s - 11) / 3;
      hitTime = 0.072 + u * 0.036 + rand01() * 0.006;
      amp = 0.16 + rand01() * 0.16;
    }

    const pitch = 0.85 + rand01() * 0.34;
    const hitPos = 0.14 + rand01() * 0.72;
    const i0 = Math.max(0, Math.floor(hitTime * rate));
    const stickLen = Math.min(length - i0, Math.floor(0.024 * rate));
    if (stickLen <= 0) continue;

    const bCos = new Float64Array(4);
    const bSin = new Float64Array(4);
    const rArr = new Float64Array(4);
    const csArr = new Float64Array(4);
    const snArr = new Float64Array(4);
    const wArr = new Float64Array(4);

    for (let m = 0; m < 4; m++) {
      const freq = bambooBaseFreqs[m] * pitch;
      const th = 2 * Math.PI * freq * dt;
      rArr[m] = Math.exp(-dt / bambooBaseTaus[m]);
      csArr[m] = Math.cos(th);
      snArr[m] = Math.sin(th);
      wArr[m] = Math.abs(Math.sin((m + 1) * Math.PI * hitPos)) * bambooBaseWeights[m];
    }

    for (let k = 0; k < stickLen; k++) {
      const tk = k * dt;
      let force = 0;
      if (tk < stickContact) {
        const sVal = Math.sin((Math.PI * tk) / stickContact);
        force = sVal * sVal;
      }
      const drive = force * invStickImpulse * dt;
      let sample = force * 0.14;

      for (let m = 0; m < 4; m++) {
        const c0 = bCos[m];
        const s0 = bSin[m];
        const nextCos = rArr[m] * (c0 * csArr[m] - s0 * snArr[m]) + drive;
        const nextSin = rArr[m] * (c0 * snArr[m] + s0 * csArr[m]);
        bCos[m] = nextCos;
        bSin[m] = nextSin;
        sample += (nextCos * 0.42 + nextSin * 0.88) * wArr[m];
      }
      out[i0 + k] += sample * amp;
    }
  }

  let peak = 0.001;
  for (let i = 0; i < length; i++) {
    const absVal = Math.abs(out[i]);
    if (absVal > peak) peak = absVal;
  }
  const norm = 0.92 / peak;
  for (let i = 0; i < length; i++) {
    out[i] *= norm;
  }

  return buffer;
}

function createLandingBuffer(context: AudioContext, variant: number): AudioBuffer {
  const rate = context.sampleRate;
  const durationSec = 0.16;
  const length = Math.ceil(rate * durationSec);
  const buffer = context.createBuffer(1, length, rate);
  const out = buffer.getChannelData(0);
  const dt = 1 / rate;

  // 1 thẻ tre dẹt rơi ra khỏi ống và nảy 5 nhịp tắt dần theo trọng lực trên mặt khay gỗ
  const basePitch = 0.95 + variant * 0.045;
  const bounces: readonly TrayBounce[] = [
    [0.0, 1.0, basePitch * 0.98, 0.22],
    [0.045, 0.62, basePitch * 1.01, 0.48],
    [0.074, 0.33, basePitch * 1.04, 0.37],
    [0.092, 0.17, basePitch * 1.06, 0.55],
    [0.103, 0.08, basePitch * 1.08, 0.41],
  ];

  const contactTime = 0.00042;
  const invImpulse = 1 / (0.5 * contactTime);

  for (const [startSec, amp, pitch, hitPos] of bounces) {
    const i0 = Math.floor(startSec * rate);
    const bounceLen = Math.min(length - i0, Math.floor(0.036 * rate));
    if (bounceLen <= 0) continue;

    const specs: ReadonlyArray<readonly [freq: number, tau: number, weight: number]> = [
      [285 * pitch, 0.0055, 0.32],
      [620 * pitch, 0.004, 0.36],
      [1060 * pitch, 0.0058, 0.68 * Math.abs(Math.sin(Math.PI * hitPos) + 0.3)],
      [1820 * pitch, 0.0042, 0.76 * Math.abs(Math.sin(2 * Math.PI * hitPos) + 0.3)],
      [2860 * pitch, 0.0027, 0.52 * Math.abs(Math.sin(3 * Math.PI * hitPos) + 0.3)],
      [4120 * pitch, 0.0015, 0.28],
    ];

    const mCount = specs.length;
    const mCos = new Float64Array(mCount);
    const mSin = new Float64Array(mCount);
    const rArr = specs.map((s) => Math.exp(-dt / s[1]));
    const csArr = specs.map((s) => Math.cos(2 * Math.PI * s[0] * dt));
    const snArr = specs.map((s) => Math.sin(2 * Math.PI * s[0] * dt));

    for (let k = 0; k < bounceLen; k++) {
      const tk = k * dt;
      let force = 0;
      if (tk < contactTime) {
        const sVal = Math.sin((Math.PI * tk) / contactTime);
        force = sVal * sVal;
      }
      const drive = force * invImpulse * dt;
      let sample = force * 0.16;

      for (let m = 0; m < mCount; m++) {
        const c0 = mCos[m];
        const s0 = mSin[m];
        const nextCos = rArr[m] * (c0 * csArr[m] - s0 * snArr[m]) + drive;
        const nextSin = rArr[m] * (c0 * snArr[m] + s0 * csArr[m]);
        mCos[m] = nextCos;
        mSin[m] = nextSin;
        sample += (nextCos * 0.4 + nextSin * 0.88) * specs[m][2];
      }
      out[i0 + k] += sample * amp;
    }
  }

  let peak = 0.001;
  for (let i = 0; i < length; i++) {
    const absVal = Math.abs(out[i]);
    if (absVal > peak) peak = absVal;
  }
  const norm = 0.92 / peak;
  for (let i = 0; i < length; i++) {
    out[i] *= norm;
  }

  return buffer;
}

export class FortuneAudio {
  private context: AudioContext | null = null;
  private shakeBuffers: AudioBuffer[] = [];
  private landingBuffers: AudioBuffer[] = [];
  private sources = new Set<AudioBufferSourceNode>();
  private lastShakeIndex = -1;

  prime() {
    if (!globalThis.AudioContext) return;
    try {
      const context = (this.context ??= new AudioContext());
      if (!this.shakeBuffers.length) {
        this.shakeBuffers = [0, 1, 2, 3].map((v) => createShakeBuffer(context, v));
        this.landingBuffers = [0, 1, 2].map((v) => createLandingBuffer(context, v));
      }
      if (context.state === "suspended") {
        void context.resume().catch(() => {});
      }
    } catch {
      // The ritual also works without Web Audio.
    }
  }

  play(landing: boolean) {
    const context = this.context;
    if (!context) return;
    if (context.state === "suspended") {
      void context.resume().catch(() => {});
    }
    if (context.state !== "running") return;

    const pool = landing ? this.landingBuffers : this.shakeBuffers;
    if (!pool.length) return;

    try {
      let index = Math.floor(Math.random() * pool.length);
      if (!landing && pool.length > 1 && index === this.lastShakeIndex) {
        index = (index + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length;
      }
      if (!landing) this.lastShakeIndex = index;

      const source = context.createBufferSource();
      const gain = context.createGain();
      source.buffer = pool[index];
      source.playbackRate.value = 0.97 + Math.random() * 0.06;
      gain.gain.value = (landing ? 0.38 : 0.24) * (0.9 + Math.random() * 0.2);

      source.connect(gain);
      gain.connect(context.destination);
      source.onended = () => {
        source.disconnect();
        gain.disconnect();
        this.sources.delete(source);
      };
      this.sources.add(source);
      source.start(context.currentTime);
    } catch {
      // Ritual animation continues safely if audio playback fails.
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
    if (this.context) void this.context.close().catch(() => {});
    this.context = null;
    this.shakeBuffers = [];
    this.landingBuffers = [];
    this.lastShakeIndex = -1;
  }
}
