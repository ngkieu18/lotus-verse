import * as THREE from 'three';

export const palette = {
  "bronze": "#886343",
  "relief": "#bd985e",
  "wood": "#986039",
  "lacquer": "#7b2925",
  "cloth": "#963e35",
  "gold": "#b68a45",
  "glow": "#ffda95",
  "celadon": "#8eaa98",
  "lotus": "#d993a5"
} as const;

export type RitualMaterials = ReturnType<typeof createRitualMaterials>;

export function createRitualMaterials() {
  let seed = 1729;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function createWeatheredCastBronzeSet() {
    const size = 512;
    const cCanvas = document.createElement('canvas');
    const rCanvas = document.createElement('canvas');
    const bCanvas = document.createElement('canvas');
    cCanvas.width = rCanvas.width = bCanvas.width = size;
    cCanvas.height = rCanvas.height = bCanvas.height = size;
    const cCtx = cCanvas.getContext('2d')!;
    const rCtx = rCanvas.getContext('2d')!;
    const bCtx = bCanvas.getContext('2d')!;

    cCtx.fillStyle = palette.bronze;
    cCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#787878';
    rCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 3600; i++) {
      const x = random() * size;
      const y = random() * size;
      const rad = 3 + random() * 19;
      const roll = random();
      if (roll < 0.46) {
        cCtx.fillStyle = 'rgba(87, 63, 46, 0.10)';
        rCtx.fillStyle = 'rgba(168, 168, 168, 0.12)';
        bCtx.fillStyle = 'rgba(54, 54, 54, 0.12)';
      } else if (roll < 0.82) {
        cCtx.fillStyle = 'rgba(158, 112, 58, 0.11)';
        rCtx.fillStyle = 'rgba(84, 84, 84, 0.12)';
        bCtx.fillStyle = 'rgba(146, 146, 146, 0.11)';
      } else {
        cCtx.fillStyle = 'rgba(168, 96, 34, 0.13)';
        rCtx.fillStyle = 'rgba(132, 132, 132, 0.1)';
        bCtx.fillStyle = 'rgba(118, 118, 118, 0.1)';
      }
      cCtx.beginPath(); cCtx.arc(x, y, rad, 0, Math.PI * 2); cCtx.fill();
      rCtx.beginPath(); rCtx.arc(x, y, rad, 0, Math.PI * 2); rCtx.fill();
      bCtx.beginPath(); bCtx.arc(x, y, rad * 0.6, 0, Math.PI * 2); bCtx.fill();
    }

    for (let i = 0; i < 11000; i++) {
      const x = random() * size;
      const y = random() * size;
      bCtx.fillStyle = random() > 0.5 ? 'rgba(176,176,176,0.18)' : 'rgba(44,44,44,0.2)';
      bCtx.fillRect(x, y, 1.5, 1.5);
    }

    const map = new THREE.CanvasTexture(cCanvas);
    const roughnessMap = new THREE.CanvasTexture(rCanvas);
    const bumpMap = new THREE.CanvasTexture(bCanvas);
    [map, roughnessMap, bumpMap].forEach((t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(2, 2);
      t.anisotropy = 8;
    });
    map.colorSpace = THREE.SRGBColorSpace;
    return { map, roughnessMap, bumpMap };
  }

  function createSeasonedJackfruitWoodSet() {
    const size = 512;
    const cCanvas = document.createElement('canvas');
    const rCanvas = document.createElement('canvas');
    const bCanvas = document.createElement('canvas');
    cCanvas.width = rCanvas.width = bCanvas.width = size;
    cCanvas.height = rCanvas.height = bCanvas.height = size;
    const cCtx = cCanvas.getContext('2d')!;
    const rCtx = rCanvas.getContext('2d')!;
    const bCtx = bCanvas.getContext('2d')!;

    const cBase = new THREE.Color(palette.wood);
    const cDark = new THREE.Color('#73503a');
    const cWarm = new THREE.Color('#bd8860');

    for (let y = 0; y < size; y++) {
      const wave = Math.sin(y * 0.045 + Math.sin(y * 0.014) * 3.5) * 0.5 + 0.5;
      const fine = Math.sin(y * 0.28) * 0.14;
      const t = Math.max(0, Math.min(1, wave + fine));
      const col = cDark.clone().lerp(cBase, t).lerp(cWarm, Math.max(0, t - 0.55) * 1.4);

      cCtx.fillStyle = col.getStyle(THREE.SRGBColorSpace);
      cCtx.fillRect(0, y, size, 1);

      const rv = Math.round(220 - t * 38);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(0, y, size, 1);

      const bv = Math.round(120 + t * 45);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(0, y, size, 1);
    }

    for (let i = 0; i < 6500; i++) {
      const x = random() * size;
      const y = random() * size;
      const len = 8 + random() * 28;
      cCtx.fillStyle = 'rgba(42, 14, 4, 0.22)';
      cCtx.fillRect(x, y, len, 1.3);
      bCtx.fillStyle = 'rgba(40, 40, 40, 0.28)';
      bCtx.fillRect(x, y, len, 1.3);
    }

    const map = new THREE.CanvasTexture(cCanvas);
    const roughnessMap = new THREE.CanvasTexture(rCanvas);
    const bumpMap = new THREE.CanvasTexture(bCanvas);
    [map, roughnessMap, bumpMap].forEach((t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(2, 2);
      t.anisotropy = 8;
    });
    map.colorSpace = THREE.SRGBColorSpace;
    return { map, roughnessMap, bumpMap };
  }

  function createCrimsonClothSet() {
    const size = 256;
    const cCanvas = document.createElement('canvas');
    const bCanvas = document.createElement('canvas');
    cCanvas.width = bCanvas.width = size;
    cCanvas.height = bCanvas.height = size;
    const cCtx = cCanvas.getContext('2d')!;
    const bCtx = bCanvas.getContext('2d')!;

    cCtx.fillStyle = palette.cloth;
    cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 4) {
      for (let x = 0; x < size; x += 4) {
        const even = (x + y) % 8 === 0;
        cCtx.fillStyle = even ? 'rgba(255, 112, 96, 0.14)' : 'rgba(92, 8, 6, 0.18)';
        cCtx.fillRect(x, y, 3, 3);
        bCtx.fillStyle = even ? '#c8c8c8' : '#525252';
        bCtx.fillRect(x, y, 3, 3);
      }
    }

    const map = new THREE.CanvasTexture(cCanvas);
    const bumpMap = new THREE.CanvasTexture(bCanvas);
    [map, bumpMap].forEach((t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(10, 10);
      t.anisotropy = 8;
    });
    map.colorSpace = THREE.SRGBColorSpace;
    return { map, bumpMap };
  }

  function createCeladonCrackleSet() {
    const size = 512;
    const cCanvas = document.createElement('canvas');
    const bCanvas = document.createElement('canvas');
    cCanvas.width = bCanvas.width = size;
    cCanvas.height = bCanvas.height = size;
    const cCtx = cCanvas.getContext('2d')!;
    const bCtx = bCanvas.getContext('2d')!;

    const grad = cCtx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0.0, '#9fc2b2');
    grad.addColorStop(0.48, palette.celadon);
    grad.addColorStop(1.0, '#688e7c');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#c8c8c8';
    bCtx.fillRect(0, 0, size, size);

    cCtx.strokeStyle = 'rgba(218, 240, 228, 0.24)';
    bCtx.strokeStyle = '#ffffff';
    cCtx.lineWidth = 3;
    bCtx.lineWidth = 3.5;
    for (let sx = 16; sx < size; sx += 64) {
      cCtx.beginPath(); cCtx.arc(sx + 16, size * 0.5, 18, 0, Math.PI * 1.45); cCtx.stroke();
      bCtx.beginPath(); bCtx.arc(sx + 16, size * 0.5, 18, 0, Math.PI * 1.45); bCtx.stroke();
    }

    cCtx.strokeStyle = 'rgba(52, 74, 63, 0.25)';
    bCtx.strokeStyle = 'rgba(75, 75, 75, 0.36)';
    cCtx.lineWidth = 1.05;
    bCtx.lineWidth = 1.05;
    const pts = Array.from({ length: 105 }, () => ({ x: random() * size, y: random() * size }));
    pts.forEach((p, idx) => {
      for (let j = idx + 1; j < pts.length; j++) {
        const q = pts[j];
        if (Math.hypot(p.x - q.x, p.y - q.y) < 70) {
          cCtx.beginPath(); cCtx.moveTo(p.x, p.y); cCtx.lineTo(q.x, q.y); cCtx.stroke();
          bCtx.beginPath(); bCtx.moveTo(p.x, p.y); bCtx.lineTo(q.x, q.y); bCtx.stroke();
        }
      }
    });

    const map = new THREE.CanvasTexture(cCanvas);
    const bumpMap = new THREE.CanvasTexture(bCanvas);
    map.colorSpace = THREE.SRGBColorSpace;
    [map, bumpMap].forEach((t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 8;
    });
    return { map, bumpMap };
  }

  function createGoldenLotusLampTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createLinearGradient(0, 256, 0, 0);
    grad.addColorStop(0.0, '#fffef2');
    grad.addColorStop(0.32, '#fff099');
    grad.addColorStop(0.75, palette.glow);
    grad.addColorStop(1.0, '#e6aa66');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 256);

    for (let x = 6; x < 128; x += 8) {
      ctx.strokeStyle = 'rgba(255, 250, 210, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(64 + (x - 64) * 0.4, 254);
      ctx.lineTo(x, 4);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createFrostedAmberBump() {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 6500; i++) {
      const x = random() * size;
      const y = random() * size;
      ctx.fillStyle = random() > 0.5 ? '#d8d8d8' : '#383838';
      ctx.beginPath(); ctx.arc(x, y, 1 + random() * 2.2, 0, Math.PI * 2); ctx.fill();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 2);
    return tex;
  }

  function createNaturalPinkLotusTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createLinearGradient(0, 256, 0, 0);
    grad.addColorStop(0.0, '#fcf7e8');
    grad.addColorStop(0.42, '#f6cbd4');
    grad.addColorStop(0.8, palette.lotus);
    grad.addColorStop(1.0, '#c74463');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 256);

    ctx.strokeStyle = 'rgba(172, 54, 82, 0.2)';
    ctx.lineWidth = 1.2;
    for (let x = 10; x < 128; x += 12) {
      ctx.beginPath();
      ctx.moveTo(64 + (x - 64) * 0.35, 252);
      ctx.quadraticCurveTo(x, 128, 64 + (x - 64) * 0.55, 6);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const bronzeTex = createWeatheredCastBronzeSet();
  const jackfruitTex = createSeasonedJackfruitWoodSet();
  const crimsonClothTex = createCrimsonClothSet();
  const celadonTex = createCeladonCrackleSet();
  const goldenPetalTex = createGoldenLotusLampTexture();
  const frostedBump = createFrostedAmberBump();
  const pinkLotusTex = createNaturalPinkLotusTexture();

  return {
    castBronze: new THREE.MeshStandardMaterial({
      map: bronzeTex.map,
      roughnessMap: bronzeTex.roughnessMap,
      bumpMap: bronzeTex.bumpMap,
      bumpScale: 0.006,
      color: '#ffffff',
      metalness: 0.48,
      roughness: 0.43,
    }),
    reliefBronze: new THREE.MeshStandardMaterial({
      bumpMap: bronzeTex.bumpMap,
      bumpScale: 0.004,
      color: palette.relief,
      metalness: 0.48,
      roughness: 0.30,
    }),
    cinnabarLacquer: new THREE.MeshPhysicalMaterial({
      color: palette.lacquer,
      roughness: 0.72,
      metalness: 0.08,
      clearcoat: 0.12,
      clearcoatRoughness: 0.2,
    }),
    gildedRim: new THREE.MeshStandardMaterial({
      color: palette.gold,
      metalness: 0.48,
      roughness: 0.28,
    }),
    lampDarkBronze: new THREE.MeshStandardMaterial({
      map: bronzeTex.map,
      roughnessMap: bronzeTex.roughnessMap,
      color: '#ffffff',
      metalness: 0.48,
      roughness: 0.38,
    }),
    lampGoldenArm: new THREE.MeshStandardMaterial({
      color: palette.gold,
      metalness: 0.48,
      roughness: 0.3,
    }),
    lampLotusPetal: new THREE.MeshPhysicalMaterial({
      map: goldenPetalTex,
      color: '#ffffff',
      emissive: palette.glow,
      emissiveIntensity: 0.55,
      roughness: 0.24,
      metalness: 0.0,
      transmission: 0,
      thickness: 0.04,
      side: THREE.DoubleSide,
    }),
    lampAmberPillar: new THREE.MeshPhysicalMaterial({
      color: palette.glow,
      emissive: palette.glow,
      emissiveIntensity: 0.55,
      bumpMap: frostedBump,
      bumpScale: 0.008,
      roughness: 0.28,
      transmission: 0,
      thickness: 0.08,
    }),
    carvedJackfruit: new THREE.MeshPhysicalMaterial({
      map: jackfruitTex.map,
      roughnessMap: jackfruitTex.roughnessMap,
      bumpMap: jackfruitTex.bumpMap,
      bumpScale: 0.0055,
      roughness: 0.72,
      metalness: 0.03,
      clearcoat: 0.12,
      clearcoatRoughness: 0.22,
      vertexColors: true,
    }),
    turnedJackfruit: new THREE.MeshPhysicalMaterial({
      map: jackfruitTex.map,
      roughnessMap: jackfruitTex.roughnessMap,
      bumpMap: jackfruitTex.bumpMap,
      bumpScale: 0.004,
      color: '#ffffff',
      roughness: 0.72,
      metalness: 0.03,
      clearcoat: 0.12,
      clearcoatRoughness: 0.2,
    }),
    darkWoodCollar: new THREE.MeshStandardMaterial({
      map: jackfruitTex.map,
      color: '#bda68e',
      roughness: 0.44,
    }),
    crimsonCushion: new THREE.MeshStandardMaterial({
      map: crimsonClothTex.map,
      bumpMap: crimsonClothTex.bumpMap,
      bumpScale: 0.007,
      roughness: 0.84,
      metalness: 0.02,
    }),
    celadonGlaze: new THREE.MeshPhysicalMaterial({
      map: celadonTex.map,
      bumpMap: celadonTex.bumpMap,
      bumpScale: 0.0035,
      roughness: 0.18,
      metalness: 0.04,
      clearcoat: 0.92,
      clearcoatRoughness: 0.09,
    }),
    pinkLotusPetal: new THREE.MeshPhysicalMaterial({
      map: pinkLotusTex,
      roughness: 0.4,
      metalness: 0.0,
      sheen: 0.75,
      sheenColor: new THREE.Color('#ffe3ea'),
      side: THREE.DoubleSide,
    }),
    lotusLeaf: new THREE.MeshStandardMaterial({
      color: '#3c6d42',
      roughness: 0.54,
      side: THREE.DoubleSide,
    }),
    seedPodGreen: new THREE.MeshStandardMaterial({
      color: '#7a9442',
      roughness: 0.52,
    }),
    stamenGold: new THREE.MeshStandardMaterial({
      color: '#efb93c',
      roughness: 0.35,
      metalness: 0.45,
    }),
    ash: new THREE.MeshStandardMaterial({
      color: '#6e6861',
      bumpMap: frostedBump,
      bumpScale: 0.007,
      roughness: 0.96,
    }),
  };
}
