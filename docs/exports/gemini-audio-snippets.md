### A. Âm thanh mõ

- File nguồn trong project: `src/features/temple/wooden-fish/woodenFishAudio.ts`, dòng 1–161.
- Code dưới đây được trích nguyên toàn bộ module âm thanh, gồm các hằng số, hàm `bandpass`, hàm `synthesize` và class `WoodenFishAudio`.

```ts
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

  prime() {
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
      if (this.context.state === "suspended") void this.context.resume().catch(() => {});
    } catch {
      // Browser audio may be unavailable; visual gameplay continues.
    }
  }

  strike() {
    try {
      if (!this.context || !this.buffers.length) return;
      const source = this.context.createBufferSource();
      source.buffer = this.buffers[Math.floor(Math.random() * this.buffers.length)];
      source.playbackRate.value = 0.985 + Math.random() * 0.03;
      const gain = this.context.createGain();
      gain.gain.value = 0.9 + Math.random() * 0.06;
      source.connect(gain);
      gain.connect(this.context.destination);
      source.onended = () => { source.disconnect(); gain.disconnect(); this.sources.delete(source); };
      this.sources.add(source);
      source.start(this.context.currentTime);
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
```

**Cách gọi hàm phát âm thanh**

1. Tạo một instance bằng `new WoodenFishAudio()` và giữ instance đó trong suốt phiên sử dụng.
2. Gọi `prime()` từ thao tác người dùng để khởi tạo buffer và yêu cầu AudioContext hoạt động.
3. Gọi `strike()` trên cùng instance cho mỗi tiếng mõ. Source hiện tại gọi hàm này khi dùi chạm mõ và âm thanh đang bật.
4. Gọi `dispose()` khi kết thúc phiên hoặc unmount, rồi bỏ tham chiếu instance.

Các điểm gọi trong `src/game/core/TempleCanvas.tsx`: dòng 84–85 tạo/chuẩn bị âm thanh, dòng 100 phát tại sự kiện tiếp xúc, dòng 68–74 dọn tài nguyên.

**Dependency cần thiết**

- Module tự chứa các dependency nội bộ trực tiếp ở đoạn trích trên.
- Môi trường TypeScript có kiểu DOM và trình duyệt hỗ trợ Web Audio API, gồm `AudioContext`, `AudioBuffer`, `AudioBufferSourceNode`, `GainNode`.
- Dùng các API JavaScript chuẩn như `Float32Array`, `Math` và `Set`.
- Âm thanh được tổng hợp trong bộ nhớ. Dependency package và file audio bên ngoài: không có.

### B. Âm thanh lắc xăm

- File nguồn trong project: `src/features/temple/fortune/fortuneAudio.ts`, dòng 1–45.
- Code dưới đây được trích nguyên toàn bộ class `FortuneAudio` đang tổng hợp và phát tiếng que tre.

```ts
export class FortuneAudio {
  private context: AudioContext | null = null;
  private buffers: AudioBuffer[] = [];

  prime() {
    if (!globalThis.AudioContext) return;
    try {
      const context = this.context ??= new AudioContext();
      if (!this.buffers.length) {
        this.buffers = [0.88, 1, 1.12].map((pitch) => {
          const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * 0.09), context.sampleRate);
          const wave = buffer.getChannelData(0);
          for (let i = 0; i < wave.length; i++) {
            const t = i / context.sampleRate;
            const grain = (Math.random() * 2 - 1) * 0.23 * Math.exp(-t * 460);
            const knock = [580, 1270, 2260].reduce((sum, hz, index) => sum +
              Math.sin(2 * Math.PI * hz * pitch * t) * Math.exp(-t * (66 + index * 50)) / (index + 2), 0);
            wave[i] = Math.min(1, t * 2600) * (grain + knock);
          }
          return buffer;
        });
      }
      if (context.state === "suspended") void context.resume().catch(() => {});
    } catch { /* The ritual also works without Web Audio. */ }
  }

  play(landing: boolean) {
    const context = this.context;
    if (context?.state !== "running" || !this.buffers.length) return;
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = this.buffers[landing ? 0 : 1 + Math.floor(Math.random() * 2)];
    gain.gain.value = (landing ? 0.34 : 0.17) * (0.88 + Math.random() * 0.24);
    source.connect(gain);
    gain.connect(context.destination);
    source.onended = () => { source.disconnect(); gain.disconnect(); };
    source.start();
  }

  dispose() {
    if (this.context) void this.context.close().catch(() => {});
    this.context = null;
    this.buffers = [];
  }
}
```

**Cách gọi lúc bắt đầu/kết thúc lắc**

1. Khi người dùng bắt đầu lượt, tạo `new FortuneAudio()`, giữ instance và gọi `prime()` để chuẩn bị ba buffer âm thanh.
2. Trong lúc lắc, gọi `play(false)` trên cùng instance tại mỗi nhịp va chạm. Mỗi lệnh phát một tiếng ngắn. Việc gọi theo nhịp do bên gọi điều khiển.
3. Khi kết thúc lắc, dừng gửi `play(false)`; tiếng đã phát tự kết thúc. Khi que rơi chạm khay, gọi `play(true)` một lần.
4. Khi thoát, đặt lại lượt hoặc unmount, gọi `dispose()` và bỏ tham chiếu instance. Source hiện tại giữ AudioContext đến lúc đặt lại lượt hoặc unmount.

Các điểm gọi trong `src/features/temple/fortune/useFortuneRitual.ts`: dòng 22–23 tạo/chuẩn bị âm thanh, dòng 39 chuyển sự kiện va chạm sang `play(landing)`, dòng 11–16 và 28–33 dọn tài nguyên.

Nhịp gọi hiện tại được xác định tại `src/features/temple/fortune/fortuneRitual.ts`, dòng 11–13, và phát sự kiện tại `src/game/environment/altar/FortuneSticks.tsx`, dòng 117–118. Tính từ đầu lượt, pha lắc bắt đầu ở 0,65 giây; có 9 nhịp va chạm từ 0,74 đến 2,18 giây, cách nhau 0,18 giây; pha lắc kết thúc ở 2,25 giây và que chạm khay ở 3,23 giây. Đây là các mốc theo thời gian animation hiện tại.

**Dependency cần thiết**

- Class tự chứa toàn bộ phần tổng hợp và phát âm thanh.
- Môi trường TypeScript có kiểu DOM và trình duyệt hỗ trợ Web Audio API, gồm `AudioContext`, `AudioBuffer`, `AudioBufferSourceNode`, `GainNode`.
- Dùng API JavaScript chuẩn `Math` và typed array do `AudioBuffer.getChannelData()` trả về.
- Âm thanh được tổng hợp trong bộ nhớ. Dependency nội bộ, dependency package và file audio bên ngoài: không có.
