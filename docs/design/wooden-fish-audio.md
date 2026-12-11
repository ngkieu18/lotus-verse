# Bộ tổng hợp tiếng mõ của Gemini

Mã tham khảo cho Phase nghiệp vụ. Lớp dưới đây được lưu nguyên văn, tách khỏi module chạy của chánh điện.

```js
class WoodenFishCocCocEngine {
  constructor() {
    this.sampleRate = 48000;
    this.ctx = null;
    this.masterGain = null;

    // Default Mõ Đại Gỗ Mít ("Cốc" trầm ấm, dứt gọn ~86ms, KHÔNG ngân chuông)
    this.f0 = 350;           // Primary Helmholtz hollow belly pitch (270 - 480 Hz)
    this.crispness = 0.58;   // Hardwood mallet-on-crown attack ("C-")
    this.gateMs = 86;        // Cushion-absorption closure time in ms (60 - 125 ms)
    this.roomSlap = 0.06;    // Ultra-short (<36ms) dry room slap (0.00 - 0.20, ZERO long reverb)

    this.drySample = null;   // Float32Array (0.24s @ 48kHz — impulse finishes within ~0.09s)
    this.finalSampleL = null;
    this.finalSampleR = null;
    this.audioBuffer = null;
    this.isDirty = true;
    this.lastStrikePerfMs = -9999;

    this._synthesizeCocCocSample();
  }

  _createRng(seed = 30579) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return (s / 4294967296) * 2 - 1;
    };
  }

  // 2nd-order Digital Biquad Bandpass Filter (Audio EQ Cookbook)
  _biquadBandpass(input, sr, centerHz, Q) {
    const out = new Float32Array(input.length);
    const clampedHz = Math.min(sr * 0.44, Math.max(40, centerHz));
    const w0 = (2 * Math.PI * clampedHz) / sr;
    const sinW = Math.sin(w0);
    const cosW = Math.cos(w0);
    const alpha = sinW / (2 * Q);

    const b0 = alpha / (1 + alpha);
    const b2 = -alpha / (1 + alpha);
    const a1 = (-2 * cosW) / (1 + alpha);
    const a2 = (1 - alpha) / (1 + alpha);

    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < input.length; i++) {
      const x0 = input[i];
      const y0 = b0 * x0 + b2 * x2 - a1 * y1 - a2 * y2;
      out[i] = y0;
      x2 = x1; x1 = x0;
      y2 = y1; y1 = y0;
    }
    return out;
  }

  // Cascade 1-pole Low-Pass Filter to strip any metallic/plastic high click > 3200 Hz
  _lowpass(input, sr, cutoffHz, passes = 2) {
    const out = new Float32Array(input);
    const rc = 1.0 / (2.0 * Math.PI * cutoffHz);
    const dt = 1.0 / sr;
    const alpha = dt / (rc + dt);
    for (let p = 0; p < passes; p++) {
      let prev = 0;
      for (let i = 0; i < out.length; i++) {
        prev += alpha * (out[i] - prev);
        out[i] = prev;
      }
    }
    return out;
  }

  // Core 48kHz Physical Slit-Drum "C-Ố-C" Synthesis (NO long sine tails, NO cathedral reverb!)
  _synthesizeCocCocSample() {
    const sr = this.sampleRate;
    const dur = 0.24; // Entire buffer is only 240ms; dry knock closes cleanly in ~86ms!
    const N = Math.floor(sr * dur);
    const dry = new Float32Array(N);

    const f0 = this.f0;
    const crisp = this.crispness;
    const gateSec = this.gateMs / 1000; // e.g. 0.086s
    const durScale = gateSec / 0.086;
    const rand = this._createRng(88412);

    // 1. Pre-generate short wood-grain & cavity air excitation noise bursts (0 - 16 ms only)
    const impactNoise = new Float32Array(N);
    const cavityExcite = new Float32Array(N);
    const exciteSamples = Math.floor(0.018 * sr);

    for (let i = 0; i < exciteSamples; i++) {
      const t = i / sr;
      const n1 = rand();
      const n2 = rand();
      // Ultra-fast 4.2ms hardwood grain knock burst for initial consonant "C-"
      impactNoise[i] = n1 * Math.exp(-t / 0.0042);
      // 14ms turbulent air/wood burst injected into resonant hollow slit cavity
      cavityExcite[i] = n2 * Math.sin(Math.min(1, t / 0.0015) * (Math.PI / 2)) * Math.exp(-t / 0.0068);
    }

    // Hardwood knock bandpass layers (1450 Hz & 2350 Hz, rolled off above 3150 Hz)
    const knockMid = this._biquadBandpass(impactNoise, sr, 1450, 2.4);
    const knockHigh = this._biquadBandpass(impactNoise, sr, 2350, 2.8);

    // Hollow carved-wood cavity air/grain resonators tuned to vowel "Ô" formants (F1 = f0, F2 = 2.18*f0)
    // This breaks pure sine wave tonality so it sounds like dry carved wood, NEVER a marimba or bell!
    const cavResF1 = this._biquadBandpass(cavityExcite, sr, f0, 8.5);
    const cavResF2 = this._biquadBandpass(cavityExcite, sr, 2.18 * f0, 6.5);
    const cavResWall = this._biquadBandpass(cavityExcite, sr, 1.53 * f0, 7.0);

    // Phase accumulators for heavily damped coupled wood/cavity modes
    let phSub = 0;
    let phF1 = 0;
    let phWall = 0;
    let phF2 = 0;
    let phF3 = 0;
    let phCrown = 0;
    const twoPidt = (2.0 * Math.PI) / sr;

    for (let i = 0; i < N; i++) {
      const t = i / sr;

      // Cushion-absorption closure gate ("-C" final stop): smoothly clamps any tail after gateSec!
      const cushionGate = Math.exp(-Math.pow(t / gateSec, 2.45));

      // --- PART A: "C-" HARDWOOD MALLET-ON-CROWN IMPACT (0 - 9 ms) ---
      // Stiff Hertzian half-sine wood contact pulse (1.25 ms)
      let hertzPulse = 0;
      const pulseWidth = 0.00145 - crisp * 0.00035;
      if (t < pulseWidth) {
        hertzPulse = (0.38 + crisp * 0.28) * Math.sin((Math.PI * t) / pulseWidth);
      }

      // Local thick jackfruit crown flex (~1120 Hz, ultra-short 5.2ms decay)
      phCrown += (1060 + crisp * 160) * (1 + 0.08 * Math.exp(-t / 0.0018)) * twoPidt;
      const crownFlex = (0.18 + crisp * 0.24) * Math.exp(-t / 0.0052) * Math.sin(phCrown);

      // Filtered wood-grain knock transient
      const grainKnock = (knockMid[i] * 1.65 + knockHigh[i] * (0.95 + crisp * 0.85)) * (0.55 + crisp * 0.65);

      // --- PART B: "-Ố-" HOLLOW SLIT-CAVITY & VOWEL "Ô" (/o/) FORMANT COUPLING ---
      const attackEnv = 1.0 - Math.exp(-t / 0.00055);

      // 1) Cushion-damped wood weight thud (0.53 * f0, ~185 Hz): dies in 25ms (tau = 8.5ms) -> chesty wood weight, ZERO hum!
      phSub += (0.53 * f0) * (1.0 + 0.06 * Math.exp(-t / 0.0025)) * twoPidt;
      const modeSub = 0.34 * attackEnv * Math.exp(-t / 0.0085) * Math.sin(phSub);

      // 2) Primary Helmholtz hollow belly cavity F1 (f0 = 350 Hz): +5.5% air compression pitch snap in 3.2ms, short tau1 = 22ms!
      const f1Inst = f0 * (1.0 + 0.055 * Math.exp(-t / 0.0032));
      phF1 += f1Inst * twoPidt;
      const modeF1 = 0.82 * attackEnv * Math.exp(-t / (0.0225 * durScale)) * cushionGate * Math.sin(phF1);

      // 3) Inharmonic thick jackfruit-wood wall shell mode (1.53 * f0, ~535 Hz): short tau = 12ms
      const fWallInst = 1.53 * f0 * (1.0 + 0.035 * Math.exp(-t / 0.0025));
      phWall += fWallInst * twoPidt;
      const modeWall = 0.44 * attackEnv * Math.exp(-t / (0.0122 * durScale)) * cushionGate * Math.sin(phWall + 0.35);

      // 4) Slit-lip 2nd Formant F2 of Vietnamese vowel "Ô" (2.18 * f0, ~763 Hz): unmistakable hollow "-ỐC" woody knock!
      const f2Inst = 2.18 * f0 * (1.0 + 0.03 * Math.exp(-t / 0.0022));
      phF2 += f2Inst * twoPidt;
      const modeF2 = (0.52 + crisp * 0.16) * attackEnv * Math.exp(-t / (0.0142 * durScale)) * cushionGate * Math.sin(phF2 + 0.72);

      // 5) Upper carved scale/arch knock mode (2.88 * f0, ~1008 Hz): crisp 6.5ms wood snap
      phF3 += (2.88 * f0) * twoPidt;
      const modeF3 = (0.18 + crisp * 0.16) * attackEnv * Math.exp(-t / 0.0065) * cushionGate * Math.sin(phF3 + 1.15);

      // --- PART C: RESONANT HOLLOW WOOD-GRAIN CAVITY AIR BURST ---
      const woodyAir =
        (cavResF1[i] * 3.4 * Math.exp(-t / (0.018 * durScale)) +
         cavResWall[i] * 2.3 * Math.exp(-t / (0.013 * durScale)) +
         cavResF2[i] * 2.9 * Math.exp(-t / (0.012 * durScale))) * cushionGate;

      dry[i] = hertzPulse + crownFlex + grainKnock + modeSub + modeF1 + modeWall + modeF2 + modeF3 + woodyAir;
    }

    // Roll off above 3150 Hz so the attack is pure dense hardwood, never plastic/metallic click
    const lpCutoff = 2450 + crisp * 850;
    const filtered = this._lowpass(dry, sr, lpCutoff, 2);

    // Internal hollow wooden chamber micro-reflection (1.15 ms) + asymmetric warm wood saturation
    const cavDelay = Math.floor(0.00115 * sr);
    let peak = 0.001;
    for (let i = 0; i < N; i++) {
      let v = filtered[i];
      if (i >= cavDelay) v += 0.16 * filtered[i - cavDelay];
      // Asymmetric wood compression enhances punchy "CỐC" transient
      const sat = Math.tanh(v * 1.42 + (v > 0 ? 0.06 * v * v : 0));
      dry[i] = sat;
      const av = Math.abs(sat);
      if (av > peak) peak = av;
    }

    const norm = 0.94 / peak;
    for (let i = 0; i < N; i++) dry[i] *= norm;
    this.drySample = dry;

    this._applyShortDryRoomSlap();
  }

  // Only ultra-short (< 36ms) dry temple table/floor early reflections — ZERO long reverb tail!
  _applyShortDryRoomSlap() {
    const sr = this.sampleRate;
    const N = this.drySample.length;
    const outL = new Float32Array(N);
    const outR = new Float32Array(N);
    const slap = this.roomSlap; // Default 0.06 (6%)

    const taps = [
      { ms: 7.5, gL: 0.42, gR: 0.30 },  // Tabletop/pedestal bounce
      { ms: 16.5, gL: -0.26, gR: 0.34 }, // Nearby altar front
      { ms: 29.0, gL: 0.18, gR: -0.20 }, // Side wall early slap
    ];

    let peak = 0.001;
    for (let i = 0; i < N; i++) {
      let l = this.drySample[i];
      let r = this.drySample[i];
      if (slap > 0.001) {
        for (let k = 0; k < taps.length; k++) {
          const d = Math.floor((taps[k].ms / 1000) * sr);
          if (i >= d) {
            l += this.drySample[i - d] * taps[k].gL * slap;
            r += this.drySample[i - d] * taps[k].gR * slap;
          }
        }
      }
      outL[i] = l;
      outR[i] = r;
      const m = Math.max(Math.abs(l), Math.abs(r));
      if (m > peak) peak = m;
    }

    const scale = 0.94 / peak;
    for (let i = 0; i < N; i++) {
      outL[i] *= scale;
      outR[i] *= scale;
    }

    this.finalSampleL = outL;
    this.finalSampleR = outR;
    this.isDirty = true;
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx({ sampleRate: this.sampleRate });
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.96;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (this.isDirty || !this.audioBuffer) {
      const buf = this.ctx.createBuffer(2, this.finalSampleL.length, this.sampleRate);
      buf.getChannelData(0).set(this.finalSampleL);
      buf.getChannelData(1).set(this.finalSampleR);
      this.audioBuffer = buf;
      this.isDirty = false;
    }
  }

  setTuning({ f0, crispness, gateMs, roomSlap }) {
    let resynthDry = false;
    let resynthSlap = false;

    if (typeof f0 === 'number' && Math.abs(f0 - this.f0) > 0.2) {
      this.f0 = f0;
      resynthDry = true;
    }
    if (typeof crispness === 'number' && Math.abs(crispness - this.crispness) > 0.005) {
      this.crispness = crispness;
      resynthDry = true;
    }
    if (typeof gateMs === 'number' && Math.abs(gateMs - this.gateMs) > 0.4) {
      this.gateMs = gateMs;
      resynthDry = true;
    }
    if (typeof roomSlap === 'number' && Math.abs(roomSlap - this.roomSlap) > 0.002) {
      this.roomSlap = roomSlap;
      resynthSlap = true;
    }

    if (resynthDry) {
      this._synthesizeCocCocSample();
    } else if (resynthSlap) {
      this._applyShortDryRoomSlap();
    }
  }

  strike(velocity = 1.0, delaySec = 0) {
    this._ensureContext();
    const startAt = this.ctx.currentTime + delaySec;

    const src = this.ctx.createBufferSource();
    src.buffer = this.audioBuffer;

    // Subtle +/-1.2% organic human strike micro-variation so rapid "cốc cốc cốc" feels alive
    const rateJitter = 1.0 + (Math.random() * 2 - 1) * 0.012;
    src.playbackRate.setValueAtTime(rateJitter, startAt);

    const hitFilter = this.ctx.createBiquadFilter();
    hitFilter.type = 'peaking';
    hitFilter.frequency.setValueAtTime(this.f0 * 2.18, startAt);
    hitFilter.Q.setValueAtTime(1.6, startAt);
    hitFilter.gain.setValueAtTime((Math.random() * 2 - 1) * 1.1, startAt);

    const hitGain = this.ctx.createGain();
    hitGain.gain.setValueAtTime(velocity * (0.94 + Math.random() * 0.06), startAt);

    src.connect(hitFilter);
    hitFilter.connect(hitGain);
    hitGain.connect(this.masterGain);
    src.start(startAt);

    if (delaySec === 0) {
      this.lastStrikePerfMs = performance.now();
    } else {
      setTimeout(() => {
        this.lastStrikePerfMs = performance.now();
      }, delaySec * 1000);
    }
  }

  // Export 100% identical Stereo 48kHz 16-bit PCM .WAV file
  exportStereoWavBlob() {
    const numCh = 2;
    const sr = this.sampleRate;
    const chL = this.finalSampleL;
    const chR = this.finalSampleR;
    const len = chL.length;

    const dataBytes = len * numCh * 2;
    const buffer = new ArrayBuffer(44 + dataBytes);
    const view = new DataView(buffer);
    const writeStr = (off, s) => {
      for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
    };

    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + dataBytes, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numCh, true);
    view.setUint32(24, sr, true);
    view.setUint32(28, sr * numCh * 2, true);
    view.setUint16(32, numCh * 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, dataBytes, true);

    let offset = 44;
    for (let i = 0; i < len; i++) {
      const sL = Math.max(-1, Math.min(1, chL[i]));
      const sR = Math.max(-1, Math.min(1, chR[i]));
      view.setInt16(offset, sL < 0 ? sL * 0x8000 : sL * 0x7FFF, true);
      view.setInt16(offset + 2, sR < 0 ? sR * 0x8000 : sR * 0x7FFF, true);
      offset += 4;
    }
    return new Blob([buffer], { type: 'audio/wav' });
  }
}
```
