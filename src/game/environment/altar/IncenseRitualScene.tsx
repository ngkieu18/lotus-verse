"use client";
import { useIncenseModelFit } from "./RitualModels";

import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DoubleSide,
  Euler,
  Group,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  QuadraticBezierCurve3,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  Vector3,
} from "three";
import { altarDisplay } from "@/game/config/altar";
import { IncenseContext } from "@/features/temple/incense/IncenseContext";
import {
  INCENSE_COLORS,
  INCENSE_STICKS,
  INCENSE_STICK_BASE_Y,
  INCENSE_TIMELINE,
} from "@/features/temple/incense/incenseRitual";

const Y_AXIS = new Vector3(0, 1, 0);
const HAND_WISPS_PER_STICK = 6;
const TOTAL_HAND_WISPS = INCENSE_STICKS.length * HAND_WISPS_PER_STICK;
const RIPPLE_COUNT = INCENSE_TIMELINE.bowCount;

const HAND_STICK_OFFSETS: ReadonlyArray<{ x: number; z: number; rx: number; rz: number }> = [
  { x: -0.018, z: -0.004, rx: 0.08, rz: 0.055 },
  { x: 0.0, z: 0.004, rx: 0.09, rz: 0.0 },
  { x: 0.018, z: -0.004, rx: 0.08, rz: -0.055 },
];

type RippleState = {
  active: boolean;
  age: number;
};

type RitualResources = {
  flameTex: CanvasTexture;
  smokeTex: CanvasTexture;
  rippleTex: CanvasTexture;
  stemGeo: CylinderGeometry;
  coatGeo: CylinderGeometry;
  emberGeo: SphereGeometry;
  tipAshGeo: CylinderGeometry;
  sleeveGeo: CylinderGeometry;
  handGeo: SphereGeometry;
  rippleGeo: PlaneGeometry;
  stemMat: MeshStandardMaterial;
  coatMat: MeshStandardMaterial;
  tipAshMat: MeshStandardMaterial;
  emberMats: MeshStandardMaterial[];
  sleeveMat: MeshStandardMaterial;
  skinMat: MeshStandardMaterial;
  flameMat: SpriteMaterial;
  handWispMats: SpriteMaterial[];
  rippleMats: MeshBasicMaterial[];
  dispose: () => void;
};

function createFlameTexture(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 62, 4, 32, 54, 36);
    grad.addColorStop(0, "rgba(255, 252, 224, 1)");
    grad.addColorStop(0.32, "rgba(255, 198, 72, 0.92)");
    grad.addColorStop(0.68, "rgba(255, 92, 18, 0.45)");
    grad.addColorStop(1, "rgba(255, 56, 0, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(32, 6);
    ctx.bezierCurveTo(60, 44, 58, 86, 32, 90);
    ctx.bezierCurveTo(6, 86, 4, 44, 32, 6);
    ctx.fill();
  }
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSmokeTexture(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
    grad.addColorStop(0, "rgba(222, 214, 202, 0.65)");
    grad.addColorStop(0.5, "rgba(207, 200, 189, 0.25)");
    grad.addColorStop(1, "rgba(207, 200, 189, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 96, 96);
  }
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createLotusRippleTexture(): CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const c = size / 2;
    ctx.clearRect(0, 0, size, size);

    // Vòng sáng đồng tâm
    ctx.strokeStyle = "rgba(235, 194, 108, 0.85)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(c, c, 94, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(235, 194, 108, 0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(c, c, 72, 0, Math.PI * 2);
    ctx.stroke();

    // 12 cánh sen vàng tỏa đều quanh vòng gợn sóng
    ctx.strokeStyle = "rgba(248, 222, 152, 0.78)";
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 12; i++) {
      ctx.save();
      ctx.translate(c, c);
      ctx.rotate((i / 12) * Math.PI * 2);
      ctx.beginPath();
      ctx.moveTo(0, -64);
      ctx.quadraticCurveTo(18, -86, 0, -112);
      ctx.quadraticCurveTo(-18, -86, 0, -64);
      ctx.stroke();
      ctx.restore();
    }
  }
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function IncenseRitualScene() {
  const { phase } = useContext(IncenseContext);
  return phase === "idle" || phase === "lit" ? null : <ActiveIncenseRitualScene />;
}

function ActiveIncenseRitualScene() {
  const fit = useIncenseModelFit();
  const { phase, stationPosition, stationRotation, onPhaseAdvance, onBowChange, playEvent } =
    useContext(IncenseContext);

  const [res, setRes] = useState<RitualResources | null>(null);

  const armsPivotRef = useRef<Group>(null);
  const flameRef = useRef<Sprite>(null);
  const handSticksGroupRef = useRef<Group>(null);
  const flyingStickRefs = useRef<Array<Group | null>>([]);
  const handWispRefs = useRef<Array<Sprite | null>>([]);
  const rippleRefs = useRef<Array<Group | null>>([]);

  const prevPhaseRef = useRef(phase);
  const stageElapsedRef = useRef(0);
  const totalElapsedRef = useRef(0);
  const ignitionFiredRef = useRef(false);
  const plantFiredRef = useRef(false);
  const lastBowRef = useRef(0);
  const ripplesRef = useRef<RippleState[]>(
    Array.from({ length: RIPPLE_COUNT }, () => ({ active: false, age: 0 })),
  );

  // Bộ đệm vector/color/curve tái sử dụng, tránh tạo rác GC trong useFrame
  const scratch = useMemo(
    () => ({
      colorLit: new Color(INCENSE_COLORS.emberLit),
      colorUnlit: new Color(INCENSE_COLORS.emberUnlit),
      startWorld: [new Vector3(), new Vector3(), new Vector3()],
      endWorld: [new Vector3(), new Vector3(), new Vector3()],
      midWorld: [new Vector3(), new Vector3(), new Vector3()],
      curves: [
        new QuadraticBezierCurve3(new Vector3(), new Vector3(), new Vector3()),
        new QuadraticBezierCurve3(new Vector3(), new Vector3(), new Vector3()),
        new QuadraticBezierCurve3(new Vector3(), new Vector3(), new Vector3()),
      ],
      tipWorld: new Vector3(),
      tempPos: new Vector3(),
      tempQuatStart: new Euler(),
      tempQuatEnd: new Euler(),
      stationOrigin: new Vector3(),
      burnerOrigin: new Vector3(),
    }),
    [],
  );

  useEffect(() => {
    const flameTex = createFlameTexture();
    const smokeTex = createSmokeTexture();
    const rippleTex = createLotusRippleTexture();

    const stemGeo = new CylinderGeometry(0.0025, 0.0026, 0.11, 10);
    const coatGeo = new CylinderGeometry(0.004, 0.0042, 0.282, 12);
    const emberGeo = new SphereGeometry(0.0048, 8, 8);
    const tipAshGeo = new CylinderGeometry(0.0036, 0.004, 0.008, 10);
    const sleeveGeo = new CylinderGeometry(0.056, 0.068, 0.34, 12);
    const handGeo = new SphereGeometry(0.042, 12, 10);
    const rippleGeo = new PlaneGeometry(1, 1);

    const stemMat = new MeshStandardMaterial({ color: INCENSE_COLORS.stem, roughness: 0.55 });
    const coatMat = new MeshStandardMaterial({ color: INCENSE_COLORS.coat, roughness: 0.88 });
    const tipAshMat = new MeshStandardMaterial({ color: INCENSE_COLORS.tipAsh, roughness: 0.96 });
    const emberMats = INCENSE_STICKS.map(
      () =>
        new MeshStandardMaterial({
          color: INCENSE_COLORS.emberUnlit,
          emissive: INCENSE_COLORS.emberEmissive,
          emissiveIntensity: 0,
        }),
    );
    const sleeveMat = new MeshStandardMaterial({ color: INCENSE_COLORS.sleeve, roughness: 0.78 });
    const skinMat = new MeshStandardMaterial({ color: INCENSE_COLORS.skin, roughness: 0.82 });

    const flameMat = new SpriteMaterial({
      map: flameTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: AdditiveBlending,
    });

    const handWispMats = Array.from(
      { length: TOTAL_HAND_WISPS },
      () =>
        new SpriteMaterial({
          map: smokeTex,
          color: INCENSE_COLORS.smoke,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        }),
    );

    const rippleMats = Array.from(
      { length: RIPPLE_COUNT },
      () =>
        new MeshBasicMaterial({
          map: rippleTex,
          color: "#f0c878",
          transparent: true,
          opacity: 0,
          depthWrite: false,
          side: DoubleSide,
          blending: AdditiveBlending,
        }),
    );

    const dispose = () => {
      flameTex.dispose();
      smokeTex.dispose();
      rippleTex.dispose();
      stemGeo.dispose();
      coatGeo.dispose();
      emberGeo.dispose();
      tipAshGeo.dispose();
      sleeveGeo.dispose();
      handGeo.dispose();
      rippleGeo.dispose();
      stemMat.dispose();
      coatMat.dispose();
      tipAshMat.dispose();
      emberMats.forEach((m) => m.dispose());
      sleeveMat.dispose();
      skinMat.dispose();
      flameMat.dispose();
      handWispMats.forEach((m) => m.dispose());
      rippleMats.forEach((m) => m.dispose());
    };

    setRes({
      flameTex,
      smokeTex,
      rippleTex,
      stemGeo,
      coatGeo,
      emberGeo,
      tipAshGeo,
      sleeveGeo,
      handGeo,
      rippleGeo,
      stemMat,
      coatMat,
      tipAshMat,
      emberMats,
      sleeveMat,
      skinMat,
      flameMat,
      handWispMats,
      rippleMats,
      dispose,
    });

    return () => {
      dispose();

    };
  }, []);

  // Cập nhật các điểm neo thế giới cho đường cong cắm nhang
  const syncCurveEndpoints = () => {
    const [sx, sy, sz] = stationPosition;
    const [bx, by, bz] = altarDisplay.ritualProps.incenseBurner.position;
    scratch.stationOrigin.set(sx, sy, sz);
    scratch.burnerOrigin.set(bx, by, bz);

    for (let i = 0; i < INCENSE_STICKS.length; i++) {
      const h = HAND_STICK_OFFSETS[i];
      const b = INCENSE_STICKS[i];

      scratch.startWorld[i]
        .set(h.x, 0.04, -0.34 + h.z)
        .applyEuler(new Euler(-0.14, 0, 0))
        .add(new Vector3(0, 1.02, -0.14))
        .applyAxisAngle(Y_AXIS, stationRotation)
        .add(scratch.stationOrigin);

      scratch.endWorld[i].set(b.x, INCENSE_STICK_BASE_Y, b.z);
      if (fit) scratch.endWorld[i].applyMatrix4(fit);
      scratch.endWorld[i].add(scratch.burnerOrigin);

      scratch.midWorld[i]
        .lerpVectors(scratch.startWorld[i], scratch.endWorld[i], 0.5)
        .setY(Math.max(scratch.startWorld[i].y, scratch.endWorld[i].y) + 0.36);

      scratch.curves[i].v0.copy(scratch.startWorld[i]);
      scratch.curves[i].v1.copy(scratch.midWorld[i]);
      scratch.curves[i].v2.copy(scratch.endWorld[i]);
    }
  };

  useFrame((_, delta) => {
    if (!res || !fit) return;
    const dt = Math.min(delta, 0.05);
    totalElapsedRef.current += dt;

    if (prevPhaseRef.current !== phase) {
      prevPhaseRef.current = phase;
      stageElapsedRef.current = 0;

      if (phase === "lighting" || phase === "idle") {
        ignitionFiredRef.current = false;
        plantFiredRef.current = false;
        lastBowRef.current = 0;
        for (const rip of ripplesRef.current) {
          rip.active = false;
          rip.age = 0;
        }
        for (const mat of res.emberMats) {
          mat.emissiveIntensity = 0;
          mat.color.copy(scratch.colorUnlit);
        }
      }
      if (phase === "planting") {
        syncCurveEndpoints();
      }
    }

    stageElapsedRef.current += dt;
    const st = stageElapsedRef.current;
    const tTotal = totalElapsedRef.current;

    // Luôn cập nhật các vòng gợn sen dưới sàn (kể cả khi chuyển sang "lit")
    for (let i = 0; i < RIPPLE_COUNT; i++) {
      const rip = ripplesRef.current[i];
      const grp = rippleRefs.current[i];
      const mat = res.rippleMats[i];
      if (!grp) continue;
      if (!rip.active) {
        grp.visible = false;
        continue;
      }
      rip.age += dt;
      const u = rip.age / 1.55;
      if (u >= 1) {
        rip.active = false;
        grp.visible = false;
        mat.opacity = 0;
        continue;
      }
      grp.visible = true;
      const scale = 0.55 + easeInOutCubic(u) * 2.1;
      grp.scale.set(scale, 1, scale);
      grp.rotation.y = u * 0.45;
      mat.opacity = Math.sin(Math.PI * (1 - u * 0.72)) * (1 - u) * 0.82;
    }

    if (phase === "idle" || phase === "lit") {
      if (armsPivotRef.current) armsPivotRef.current.visible = false;
      if (flameRef.current) flameRef.current.visible = false;
      for (const s of flyingStickRefs.current) {
        if (s) s.visible = false;
      }
      for (const m of res.handWispMats) m.opacity = 0;
      return;
    }

    // Giai đoạn cầm nhang trên tay: lighting -> bowing -> planting
    const armsPivot = armsPivotRef.current;
    const handGroup = handSticksGroupRef.current;

    if (phase === "lighting") {
      if (armsPivot) {
        armsPivot.visible = true;
        armsPivot.rotation.x = -0.05;
        armsPivot.position.set(0, 1.02, -0.14);
      }
      if (handGroup) handGroup.visible = true;
      for (const s of flyingStickRefs.current) {
        if (s) s.visible = false;
      }

      if (!ignitionFiredRef.current && st >= 0.15) {
        ignitionFiredRef.current = true;
        playEvent("ignition");
      }

      // Ngọn lửa quét ngang châm lần lượt 3 đầu nhang từ trái sang phải
      const flame = flameRef.current;
      const flameU = Math.min(1, Math.max(0, (st - 0.18) / 1.25));
      if (flame) {
        const showFlame = st >= 0.1 && st <= 1.6;
        flame.visible = showFlame;
        if (showFlame) {
          const xSweep = -0.045 + easeInOutCubic(flameU) * 0.09;
          const flicker = 0.068 + Math.sin(tTotal * 32) * 0.011;
          flame.position.set(xSweep, 1.48, -0.45);
          flame.scale.set(flicker * 0.72, flicker * 1.15, 1);
          res.flameMat.opacity = st > 1.35 ? Math.max(0, (1.6 - st) / 0.25) : 0.94;
        }
      }

      // Đầu nhang sáng dần theo vị trí lửa
      for (let i = 0; i < INCENSE_STICKS.length; i++) {
        const litStart = 0.25 + i * 0.35;
        const glow = Math.min(1, Math.max(0, (st - litStart) / 0.3));
        res.emberMats[i].emissiveIntensity = glow * 1.5;
        res.emberMats[i].color.copy(scratch.colorUnlit).lerp(scratch.colorLit, glow);
        updateHandWisps(i, glow, 0, -0.05);
      }

      if (st >= INCENSE_TIMELINE.lightingDuration) {
        onPhaseAdvance("bowing");
      }
      return;
    }

    if (phase === "bowing") {
      if (flameRef.current) flameRef.current.visible = false;
      if (armsPivot) armsPivot.visible = true;
      if (handGroup) handGroup.visible = true;
      for (const s of flyingStickRefs.current) {
        if (s) s.visible = false;
      }

      const cycle = INCENSE_TIMELINE.bowCycleDuration;
      const bowIdx = Math.min(INCENSE_TIMELINE.bowCount - 1, Math.floor(st / cycle));
      const localU = Math.min(1, (st - bowIdx * cycle) / cycle);

      // Cung vái lạy: dâng ngang trán rồi cúi vái về phía bàn Tam Bảo (-Z)
      const bowCurve = Math.pow(Math.sin(Math.PI * Math.min(1, localU / 0.88)), 1.35);
      const liftY = Math.sin(Math.PI * Math.min(1, localU / 0.88)) * 0.09;
      const pitchX = -0.14 - bowCurve * 0.62;

      if (armsPivot) {
        armsPivot.position.set(0, 1.02 + liftY, -0.14 - bowCurve * 0.06);
        armsPivot.rotation.x = pitchX;
      }

      const bowNumber = bowIdx + 1;
      if (localU >= 0.36 && lastBowRef.current < bowNumber) {
        lastBowRef.current = bowNumber;
        onBowChange(bowNumber);
        playEvent("bow", bowIdx);
        const rip = ripplesRef.current[bowIdx];
        if (rip) {
          rip.active = true;
          rip.age = 0;
        }
      }

      for (let i = 0; i < INCENSE_STICKS.length; i++) {
        res.emberMats[i].emissiveIntensity = 1.5;
        res.emberMats[i].color.copy(scratch.colorLit);
        updateHandWisps(i, 1, liftY, pitchX);
      }

      if (st >= INCENSE_TIMELINE.bowCount * cycle) {
        onPhaseAdvance("planting");
      }
      return;
    }

    if (phase === "planting") {
      if (flameRef.current) flameRef.current.visible = false;
      if (handGroup) handGroup.visible = false;
      for (const m of res.handWispMats) m.opacity = 0;

      const u = Math.min(1, st / INCENSE_TIMELINE.plantingDuration);
      const eased = easeInOutCubic(u);

      // Hai tay hạ dần tự nhiên sau khi rời nhang
      if (armsPivot) {
        armsPivot.visible = true;
        armsPivot.position.set(0, 1.02 - eased * 0.06, -0.14);
        armsPivot.rotation.x = -0.14 + eased * 0.52;
      }

      // 3 cây nhang đang cháy lướt theo đường cong về đúng 3 khe trên lư hương
      for (let i = 0; i < INCENSE_STICKS.length; i++) {
        const stickGrp = flyingStickRefs.current[i];
        if (!stickGrp) continue;
        stickGrp.visible = true;
        scratch.curves[i].getPoint(eased, scratch.tempPos);
        stickGrp.position.copy(scratch.tempPos);
        stickGrp.scale.setScalar(1 + (fit.elements[0] - 1) * eased);

        const h = HAND_STICK_OFFSETS[i];
        const b = INCENSE_STICKS[i];
        stickGrp.rotation.set(
          h.rx + (b.rx - h.rx) * eased,
          stationRotation * (1 - eased),
          h.rz + (b.rz - h.rz) * eased,
        );
        res.emberMats[i].emissiveIntensity = 1.5;
        res.emberMats[i].color.copy(scratch.colorLit);
      }

      if (!plantFiredRef.current && u >= 0.94) {
        plantFiredRef.current = true;
        playEvent("plant");
      }
      if (u >= 1) {
        onPhaseAdvance("lit");
      }
    }
  });

  // Khói mảnh bay ra từ 3 đầu nhang cầm trên tay trong lúc châm và vái lạy
  function updateHandWisps(stickIndex: number, glow: number, liftY: number, pitchX: number) {
    if (!res) return;
    const h = HAND_STICK_OFFSETS[stickIndex];
    const localTipY = 0.44;
    const localTipZ = -0.34;
    const cosP = Math.cos(pitchX);
    const sinP = Math.sin(pitchX);

    const rotY = localTipY * cosP - localTipZ * sinP;
    const rotZ = localTipY * sinP + localTipZ * cosP;

    const tipX = h.x;
    const tipY = 1.02 + liftY + rotY;
    const tipZ = -0.14 + rotZ;

    for (let j = 0; j < HAND_WISPS_PER_STICK; j++) {
      const idx = stickIndex * HAND_WISPS_PER_STICK + j;
      const sprite = handWispRefs.current[idx];
      if (!sprite) continue;
      if (glow <= 0.05) {
        res.handWispMats[idx].opacity = 0;
        continue;
      }
      const age = (totalElapsedRef.current * 0.42 + j / HAND_WISPS_PER_STICK) % 1;
      sprite.position.set(
        tipX + Math.sin(age * 7 + totalElapsedRef.current + stickIndex) * age * 0.06,
        tipY + age * 0.44,
        tipZ + Math.cos(age * 5 + totalElapsedRef.current) * age * 0.04,
      );
      const scale = 0.02 + age * 0.11;
      sprite.scale.setScalar(scale);
      res.handWispMats[idx].opacity = Math.sin(Math.PI * age) * glow * 0.24;
    }
  }

  if (!res) return null;

  return (
    <group name="incense-ritual-scene" dispose={null}>
      {/* Cụm tay chắp, ngọn lửa châm nhang, khói tay & vòng gợn sen theo vị trí đứng hành lễ */}
      <group position={stationPosition} rotation={[0, stationRotation, 0]}>
        <group ref={armsPivotRef} position={[0, 1.02, -0.14]} visible={false}>
          {/* Cẳng tay trái & phải theo bảng màu Player.tsx (#46675c / #d4ad83) */}
          <mesh
            geometry={res.sleeveGeo}
            material={res.sleeveMat}
            position={[-0.14, -0.02, -0.16]}
            rotation={[Math.PI / 2 - 0.18, 0, -0.36]}
          />
          <mesh
            geometry={res.sleeveGeo}
            material={res.sleeveMat}
            position={[0.14, -0.02, -0.16]}
            rotation={[Math.PI / 2 - 0.18, 0, 0.36]}
          />
          <mesh
            geometry={res.handGeo}
            material={res.skinMat}
            position={[-0.032, 0.04, -0.33]}
            scale={[0.72, 1.15, 0.92]}
          />
          <mesh
            geometry={res.handGeo}
            material={res.skinMat}
            position={[0.032, 0.04, -0.33]}
            scale={[0.72, 1.15, 0.92]}
          />

          {/* 3 cây nhang cầm trong lòng bàn tay */}
          <group ref={handSticksGroupRef} position={[0, 0.04, -0.34]}>
            {HAND_STICK_OFFSETS.map((h, i) => (
              <group key={`hand-stick-${i}`} position={[h.x, 0, h.z]} rotation={[h.rx, 0, h.rz]}>
                <mesh geometry={res.stemGeo} material={res.stemMat} position={[0, 0.055, 0]} />
                <mesh geometry={res.coatGeo} material={res.coatMat} position={[0, 0.251, 0]} />
                <mesh geometry={res.emberGeo} material={res.emberMats[i]} position={[0, 0.394, 0]} />
                <mesh geometry={res.tipAshGeo} material={res.tipAshMat} position={[0, 0.398, 0]} />
              </group>
            ))}
          </group>
        </group>

        {/* Ngọn lửa nhỏ quét ngang khi châm nhang */}
        <sprite ref={flameRef} material={res.flameMat} visible={false} renderOrder={7} />

        {/* Khói mảnh trên tay */}
        {Array.from({ length: TOTAL_HAND_WISPS }, (_, i) => (
          <sprite
            key={`hand-wisp-${i}`}
            ref={(el) => {
              handWispRefs.current[i] = el;
            }}
            material={res.handWispMats[i]}
            renderOrder={5}
          />
        ))}

        {/* 3 vòng gợn sen vàng lan dưới sàn mỗi khi cúi lạy */}
        {Array.from({ length: RIPPLE_COUNT }, (_, i) => (
          <group
            key={`bow-ripple-${i}`}
            ref={(el) => {
              rippleRefs.current[i] = el;
            }}
            position={[0, 0.014, 0]}
            visible={false}
          >
            <mesh
              geometry={res.rippleGeo}
              material={res.rippleMats[i]}
              rotation={[-Math.PI / 2, 0, 0]}
            />
          </group>
        ))}
      </group>

      {/* 3 cây nhang lướt trong world space về đúng 3 khe trên lư hương */}
      {INCENSE_STICKS.map((_, i) => (
        <group
          key={`flying-stick-${i}`}
          ref={(el) => {
            flyingStickRefs.current[i] = el;
          }}
          visible={false}
        >
          <mesh geometry={res.stemGeo} material={res.stemMat} position={[0, 0.055, 0]} />
          <mesh geometry={res.coatGeo} material={res.coatMat} position={[0, 0.251, 0]} />
          <mesh geometry={res.emberGeo} material={res.emberMats[i]} position={[0, 0.394, 0]} />
          <mesh geometry={res.tipAshGeo} material={res.tipAshMat} position={[0, 0.398, 0]} />
        </group>
      ))}
    </group>
  );
}
