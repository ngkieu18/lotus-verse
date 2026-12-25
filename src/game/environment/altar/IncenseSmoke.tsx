"use client";
import { useIncenseModelFit } from "./RitualModels";

import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  CanvasTexture,
  DoubleSide,
  Group,
  MeshBasicMaterial,
  Shape,
  ShapeGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
} from "three";
import { altarDisplay } from "@/game/config/altar";
import { IncenseContext } from "@/features/temple/incense/IncenseContext";
import { INCENSE_COLORS, INCENSE_STICKS } from "@/features/temple/incense/incenseRitual";

const WISPS_PER_STICK = 14;
const TOTAL_WISPS = INCENSE_STICKS.length * WISPS_PER_STICK;
const SPARK_COUNT = 12;
const ASH_COUNT = 9;
const MOTE_COUNT = 18;
const LOTUS_PETAL_COUNT = 12;

type SmokeResources = {
  smokeTex: CanvasTexture;
  glowTex: CanvasTexture;
  petalGeo: ShapeGeometry;
  petalMat: MeshBasicMaterial;
  ashMat: MeshBasicMaterial;
  wispMats: SpriteMaterial[];
  sparkMats: SpriteMaterial[];
  moteMats: SpriteMaterial[];
  dispose: () => void;
};

function createSoftRadialTexture(
  stops: ReadonlyArray<readonly [offset: number, color: string]>,
  size = 128,
): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
    for (const [offset, color] of stops) {
      grad.addColorStop(offset, color);
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createLotusPetalGeometry(): ShapeGeometry {
  const shape = new Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.055, 0.04, 0.068, 0.14, 0, 0.23);
  shape.bezierCurveTo(-0.068, 0.14, -0.055, 0.04, 0, 0);
  const geo = new ShapeGeometry(shape, 10);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const x = pos.getX(i);
    // Uốn cong lòng cánh sen tự nhiên
    const cupZ = -Math.pow(y / 0.23, 1.8) * 0.055 + Math.abs(x) * 0.16;
    pos.setZ(i, cupZ);
  }
  geo.computeVertexNormals();
  return geo;
}

function wrapVietnameseText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const cleaned = text.trim().replace(/\s+/g, " ");
  if (!cleaned) return [];
  const words = cleaned.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (lines.length >= maxLines) {
        const last = lines[maxLines - 1];
        lines[maxLines - 1] = last.length > 2 ? `${last.slice(0, -1)}…` : `${last}…`;
        return lines;
      }
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

function createWishBannerTexture(wish: string): CanvasTexture {
  const width = 640;
  const height = 192;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.clearRect(0, 0, width, height);

    ctx.font = "600 28px 'Segoe UI', 'Noto Sans', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#f8ecd0";
    ctx.shadowColor = "rgba(255, 198, 92, 0.45)";
    ctx.shadowBlur = 10;

    const lines = wrapVietnameseText(ctx, wish, width - 80, 3);
    const lineHeight = 38;
    const totalH = (lines.length - 1) * lineHeight;
    const startY = height / 2 - totalH / 2 - 4;
    lines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, startY + idx * lineHeight);
    });

    ctx.shadowBlur = 0;
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function IncenseSmoke() {
  const fit = useIncenseModelFit();
  const { wish } = useContext(IncenseContext);
  const [resources, setResources] = useState<SmokeResources | null>(null);
  const [wishBanner, setWishBanner] = useState<{ tex: CanvasTexture; mat: SpriteMaterial } | null>(null);

  const wispRefs = useRef<Array<Sprite | null>>([]);
  const sparkRefs = useRef<Array<Sprite | null>>([]);
  const moteRefs = useRef<Array<Sprite | null>>([]);
  const ashRefs = useRef<Array<Group | null>>([]);
  const lotusGroupRef = useRef<Group>(null);
  const wishSpriteRef = useRef<Sprite>(null);
  const elapsedRef = useRef(0);
  const wishElapsedRef = useRef(0);

  const wispSeeds = useMemo(
    () =>
      Array.from({ length: TOTAL_WISPS }, (_, i) => ({
        stickIndex: Math.floor(i / WISPS_PER_STICK),
        slot: i % WISPS_PER_STICK,
        phase: (i * 1.6180339) % (Math.PI * 2),
        driftSpeed: 0.9 + ((i * 7) % 5) * 0.14,
      })),
    [],
  );

  const sparkSeeds = useMemo(
    () =>
      Array.from({ length: SPARK_COUNT }, (_, i) => ({
        stickIndex: i % INCENSE_STICKS.length,
        offset: i / SPARK_COUNT,
        angle: i * 2.39996,
      })),
    [],
  );

  const moteSeeds = useMemo(
    () =>
      Array.from({ length: MOTE_COUNT }, (_, i) => ({
        offset: i / MOTE_COUNT,
        radius: 0.24 + ((i * 5) % 7) * 0.055,
        angle: i * 2.39996,
        speed: 0.14 + (i % 4) * 0.035,
      })),
    [],
  );

  const ashSeeds = useMemo(
    () =>
      Array.from({ length: ASH_COUNT }, (_, i) => ({
        stickIndex: i % INCENSE_STICKS.length,
        offset: i / ASH_COUNT,
        side: i % 2 === 0 ? 1 : -1,
      })),
    [],
  );

  useEffect(() => {
    const smokeTex = createSoftRadialTexture([
      [0, "rgba(222, 214, 202, 0.72)"],
      [0.42, "rgba(207, 200, 189, 0.34)"],
      [0.78, "rgba(207, 200, 189, 0.08)"],
      [1, "rgba(207, 200, 189, 0)"],
    ]);
    const glowTex = createSoftRadialTexture([
      [0, "rgba(255, 240, 188, 1)"],
      [0.35, "rgba(255, 198, 92, 0.58)"],
      [1, "rgba(255, 140, 48, 0)"],
    ], 64);

    const petalGeo = createLotusPetalGeometry();
    const petalMat = new MeshBasicMaterial({
      color: "#ede4d5",
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
      side: DoubleSide,
    });
    const ashMat = new MeshBasicMaterial({
      color: INCENSE_COLORS.tipAsh,
      transparent: true,
      opacity: 0.72,
      side: DoubleSide,
    });

    const wispMats = Array.from(
      { length: TOTAL_WISPS },
      () =>
        new SpriteMaterial({
          map: smokeTex,
          color: INCENSE_COLORS.smoke,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        }),
    );
    const sparkMats = Array.from(
      { length: SPARK_COUNT },
      () =>
        new SpriteMaterial({
          map: glowTex,
          color: "#ffae4d",
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: AdditiveBlending,
        }),
    );
    const moteMats = Array.from(
      { length: MOTE_COUNT },
      () =>
        new SpriteMaterial({
          map: glowTex,
          color: "#ffd98a",
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: AdditiveBlending,
        }),
    );

    const dispose = () => {
      smokeTex.dispose();
      glowTex.dispose();
      petalGeo.dispose();
      petalMat.dispose();
      ashMat.dispose();
      wispMats.forEach((m) => m.dispose());
      sparkMats.forEach((m) => m.dispose());
      moteMats.forEach((m) => m.dispose());
    };

    setResources({ smokeTex, glowTex, petalGeo, petalMat, ashMat, wispMats, sparkMats, moteMats, dispose });
    return () => {
      dispose();
      setResources(null);
    };
  }, []);

  useEffect(() => {
    wishElapsedRef.current = 0;
    const trimmed = wish.trim();
    if (!trimmed) {
      setWishBanner(null);
      return;
    }
    const tex = createWishBannerTexture(trimmed);
    const mat = new SpriteMaterial({
      map: tex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    setWishBanner({ tex, mat });
    return () => {
      mat.dispose();
      tex.dispose();
    };
  }, [wish]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;
    const t = elapsedRef.current;
    if (!resources) return;

    // 1. Ba luồng khói mảnh tách đúng từ 3 đầu nhang
    for (let i = 0; i < TOTAL_WISPS; i++) {
      const sprite = wispRefs.current[i];
      if (!sprite) continue;
      const seed = wispSeeds[i];
      const [tx, ty, tz] = INCENSE_STICKS[seed.stickIndex].tipLocal;
      const age = (t * 0.24 + seed.slot / WISPS_PER_STICK) % 1;
      const rise = age * 1.15;
      const swayX = Math.sin(age * 6.5 + t * seed.driftSpeed + seed.phase) * (0.012 + age * 0.095);
      const swayZ = Math.cos(age * 5.2 + t * 0.7 + seed.phase) * (0.008 + age * 0.05);
      sprite.position.set(tx + swayX, ty + 0.01 + rise, tz + swayZ);
      const scale = 0.028 + age * 0.21;
      sprite.scale.set(scale * (0.9 + age * 0.35), scale, 1);
      resources.wispMats[i].opacity = Math.sin(Math.PI * age) * (0.28 * (1 - age * 0.35));
    }

    // 2. Hoa sen khói nở chậm và xoay nhẹ trên đỉnh lư hương
    if (lotusGroupRef.current) {
      const lotusCycle = (t * 0.12) % 1;
      const lotusAlpha = Math.sin(Math.PI * lotusCycle);
      lotusGroupRef.current.position.set(0, 1.05 + lotusCycle * 0.58, 0.015);
      lotusGroupRef.current.rotation.y = t * 0.26;
      const openScale = 0.35 + lotusCycle * 0.78;
      lotusGroupRef.current.scale.setScalar(openScale);
      resources.petalMat.opacity = lotusAlpha * 0.24;
    }

    // 3. Tia lửa nhỏ từ 3 đầu nhang
    for (let i = 0; i < SPARK_COUNT; i++) {
      const sp = sparkRefs.current[i];
      if (!sp) continue;
      const seed = sparkSeeds[i];
      const [tx, ty, tz] = INCENSE_STICKS[seed.stickIndex].tipLocal;
      const age = (t * 0.65 + seed.offset) % 1;
      const r = age * 0.055;
      sp.position.set(
        tx + Math.cos(seed.angle + t * 2) * r,
        ty + 0.01 + age * 0.28,
        tz + Math.sin(seed.angle + t * 1.7) * r,
      );
      const s = (1 - age) * 0.024 + 0.004;
      sp.scale.setScalar(s);
      resources.sparkMats[i].opacity = Math.sin(Math.PI * age) * 0.9;
    }

    // 4. Tàn nhang nhỏ rơi uốn lượn quanh miệng lư
    for (let i = 0; i < ASH_COUNT; i++) {
      const ash = ashRefs.current[i];
      if (!ash) continue;
      const seed = ashSeeds[i];
      const [tx, ty, tz] = INCENSE_STICKS[seed.stickIndex].tipLocal;
      const age = (t * 0.2 + seed.offset) % 1;
      ash.position.set(
        tx + seed.side * (0.006 + age * 0.032) + Math.sin(age * 9 + t) * 0.01,
        ty - age * 0.36,
        tz + Math.cos(age * 7 + t) * 0.014,
      );
      ash.rotation.set(age * 3.8, t * 0.9 + i, age * 4.2);
      const fade = Math.sin(Math.PI * age);
      ash.scale.setScalar(0.55 + fade * 0.6);
    }

    // Show once, hold briefly for reading, then drift upward and dissolve.
    if (wishBanner) wishElapsedRef.current += dt;
    const wishTime = wishElapsedRef.current;
    const dissolve = Math.min(1, Math.max(0, (wishTime - 3.5) / 3));
    const fade = dissolve * dissolve * (3 - 2 * dissolve);
    if (wishSpriteRef.current && wishBanner) {
      const sprite = wishSpriteRef.current;
      sprite.visible = dissolve < 1;
      sprite.position.set(Math.sin(wishTime * 0.7) * 0.025 + fade * 0.1, 1.38 + wishTime * 0.035 + fade * 0.25, 0.02);
      sprite.scale.set(0.92 * (1 + fade * 0.22), 0.276 * (1 + fade * 0.35), 1);
      wishBanner.mat.opacity = Math.min(1, wishTime / 0.9) * (1 - fade) * 0.92;
    }

    for (let i = 0; i < MOTE_COUNT; i++) {
      const mote = moteRefs.current[i];
      if (!mote) continue;
      const seed = moteSeeds[i];
      const age = (t * seed.speed + seed.offset) % 1;
      const angle = seed.angle + t * 0.42;
      mote.position.set(
        Math.cos(angle) * seed.radius * (0.85 + age * 0.45),
        0.95 + age * 1.15,
        Math.sin(angle) * seed.radius * 0.65,
      );
      const s = 0.022 + Math.sin(Math.PI * age) * 0.024;
      mote.scale.setScalar(s);
      mote.visible = Boolean(wishBanner) && dissolve < 1;
      resources.moteMats[i].opacity = Math.sin(Math.PI * age) * 0.78 * (1 - fade);
    }
  });

  if (!resources || !fit) return null;

  return (
    <group name="incense-smoke-effects" position={altarDisplay.ritualProps.incenseBurner.position}>
      <group matrix={fit} matrixAutoUpdate={false}>
      {/* 3 luồng khói mảnh */}
      {wispSeeds.map((_, i) => (
        <sprite
          key={`smoke-wisp-${i}`}
          ref={(el) => {
            wispRefs.current[i] = el;
          }}
          material={resources.wispMats[i]}
          renderOrder={4}
        />
      ))}

      {/* Đóa hoa sen khói nở chậm */}
      <group ref={lotusGroupRef} name="incense-smoke-lotus">
        {Array.from({ length: LOTUS_PETAL_COUNT }, (_, i) => {
          const isInner = i >= 6;
          const idx = isInner ? i - 6 : i;
          const angle = (idx / 6) * Math.PI * 2 + (isInner ? Math.PI / 6 : 0);
          return (
            <group key={`smoke-petal-${i}`} rotation={[0, angle, 0]}>
              <mesh
                geometry={resources.petalGeo}
                material={resources.petalMat}
                rotation={[isInner ? -0.58 : -1.02, 0, 0]}
                scale={isInner ? 0.74 : 1}
              />
            </group>
          );
        })}
      </group>

      {/* Tia lửa nhỏ từ đầu nhang */}
      {sparkSeeds.map((_, i) => (
        <sprite
          key={`incense-spark-${i}`}
          ref={(el) => {
            sparkRefs.current[i] = el;
          }}
          material={resources.sparkMats[i]}
          renderOrder={6}
        />
      ))}

      {/* Tàn nhang rơi */}
      {ashSeeds.map((_, i) => (
        <group
          key={`incense-ash-${i}`}
          ref={(el) => {
            ashRefs.current[i] = el;
          }}
        >
          <mesh material={resources.ashMat}>
            <boxGeometry args={[0.004, 0.016, 0.002]} />
          </mesh>
        </group>
      ))}

      {/* Bụi vàng quanh lời nguyện */}
      {moteSeeds.map((_, i) => (
        <sprite
          key={`wish-mote-${i}`}
          ref={(el) => {
            moteRefs.current[i] = el;
          }}
          material={resources.moteMats[i]}
          renderOrder={7}
        />
      ))}

      {/* Dải chữ lời nguyện bay */}
      {wishBanner && (
        <sprite
          ref={wishSpriteRef}
          name="incense-wish-banner"
          material={wishBanner.mat}
          renderOrder={8}
        />
      )}
      </group>
    </group>
  );
}
