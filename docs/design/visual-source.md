# LotusVerse — Mã nguồn đồ họa 3D

Bản bàn giao thiết kế cho Gemini · 11/12/2026. Đường dẫn tính từ thư mục gốc dự án. Mỗi khối mã bên dưới là toàn văn của file tương ứng.

## Cách đọc scene

Bắt đầu từ `src/app/temple/page.tsx`, theo `TempleCanvas → GameWorld → MainHallScene`. `MainHall` ghép kiến trúc và đệm thiền. `Altar` ghép bàn, tượng, vật phẩm đặt trên mặt bàn và vật phẩm đặt sàn. `TempleMaterials` cấp vật liệu dùng chung, còn `Lighting` xác định ánh sáng toàn cảnh.

## Ràng buộc khi thiết kế lại

- Dùng một Canvas tại /temple. Một world unit bằng một mét, Y là chiều cao và X/Z là mặt đất. Giữ chánh điện 16 × 24 m, cao khoảng 8 m, cửa thông thủy 4 m và lối giữa 3 m. Giữ bố cục đã bỏ cột và xà trần.
- Giữ spawn (0, 0, 9.5) và hướng ban đầu −Z. Bảo toàn điều khiển theo hướng camera, tốc độ đi/chạy 2/4 m/s, giới hạn di chuyển, camera theo sau và phép kiểm tra va chạm. Hình học hiển thị phải khớp collider hiện hành.
- Bàn Tam Bảo có footprint 8 × 4 m tại (0, 0, −8.7). Giữ một vùng tương tác tại (0, 0, −5.45), kích thước 8 × 2.2 × 2.4 m và năm mục trong altarActions. Giữ phím E, HUD, khóa điều khiển khi mở menu và cách đóng menu.
- Giữ tượng ở trung tâm, cao mục tiêu 3.4 m, hướng +Z. Giữ ID vật phẩm. Theo hướng nhìn từ cửa, thùng công đức ở sàn bên phải, mõ và dùi ở vị trí chủ lễ phía trước, lệch trái. Giữ lối đi giữa thông thoáng.
- Dùng chung meditationSeatLayout cho cả hiển thị và gameplay. Giữ đủ 20 đệm, ID, tọa độ, hướng −Z, phạm vi tương tác, cách chọn đệm trống gần nhất, trạng thái chiếm chỗ và kiểm tra điểm đứng dậy. Khi ngồi, chuyển động bị khóa và camera vẫn xoay/zoom được.
- Vật phẩm nghi lễ hiện dùng geometry procedural, tránh InstancedMesh cho cụm này. Giữ một nguồn sáng đổ bóng chính. Người dùng nghiệm thu trực quan trên trình duyệt.

## Asset hiện có

Dung lượng lấy từ file trong workspace. Nguồn và giấy phép theo manifest của dự án.

| File | Byte | Vai trò và nguồn |
| --- | ---: | --- |
| `public/assets/models/altar/kamakura-great-buddha-statue.glb` | 2107028 | Tượng Kamakura, 19.596 tam giác, hiển thị bằng vật liệu đồng cổ. [Mint](https://mint.gg/free-3d-models/kamakura-great-buddha-statue), CC0. |
| `public/assets/textures/wood_planks_diff_1k.jpg` | 609525 | Màu gỗ 1K. [Wood Planks của Amal Kumar, Poly Haven](https://polyhaven.com/a/wood_planks), CC0. |
| `public/assets/textures/wood_planks_rough_1k.jpg` | 299757 | Roughness 1K. [Wood Planks của Amal Kumar, Poly Haven](https://polyhaven.com/a/wood_planks), CC0. |

Nền gạch dùng DataTexture 256 × 256 sinh trong TempleMaterials. GLB và JPEG được liệt kê để đối chiếu hoặc đính kèm riêng khi cần xem chính asset.

## Phiên bản thư viện trong package-lock.json

- `next@16.5.1`
- `react@19.3.1`
- `react-dom@19.3.1`
- `three@0.180.0`
- `@react-three/fiber@9.8.2`
- `@react-three/drei@10.7.9`
- `@types/three@0.180.0`
- `typescript@5.9.3`
- `tailwindcss@4.3.5`

## Khởi tạo route và scene

### `src/app/globals.css`

````css
@import "tailwindcss";

:root {
  color-scheme: dark;
  background: #171513;
  color: #f6efe3;
  font-family: Arial, Helvetica, sans-serif;
}

* { box-sizing: border-box; }
html, body { width: 100%; min-height: 100%; margin: 0; }
body { overflow: hidden; }
````

### `src/app/layout.tsx`

````tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LotusVerse — Chánh điện",
  description: "Không gian chùa trực tuyến LotusVerse",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi"><body>{children}</body></html>;
}
````

### `src/app/temple/page.tsx`

````tsx
import { TempleCanvas } from "@/game/core/TempleCanvas";

export default function TemplePage() {
  return <main className="h-dvh w-screen overflow-hidden"><TempleCanvas /></main>;
}
````

### `src/game/core/GameWorld.tsx`

````tsx
import { MainHallScene } from "@/game/scenes/MainHallScene";
import { Player } from "@/game/entities/Player";
import type { Interactable } from "@/game/types/game";

type Props = {
  locked: boolean;
  seated: boolean;
  occupiedSeatIds: readonly string[];
  onNearbyChange: (item: Interactable | null) => void;
  onAltarInteract: () => void;
  onSeatedChange: (seatId: string | null) => void;
};

export function GameWorld({ locked, seated, occupiedSeatIds, onNearbyChange, onAltarInteract, onSeatedChange }: Props) {
  return <>
    <MainHallScene occupiedSeatIds={occupiedSeatIds} />
    <group>
      <Player locked={locked} seated={seated} onNearbyChange={onNearbyChange} onAltarInteract={onAltarInteract} onSeatedChange={onSeatedChange} />
    </group>
  </>;
}
````

### `src/game/core/TempleCanvas.tsx`

````tsx
"use client";

import { Component, Suspense, useCallback, useEffect, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import type { WebGLRenderer } from "three";
import { GameWorld } from "./GameWorld";
import type { Interactable } from "@/game/types/game";
import { TempleHUD } from "@/components/temple/TempleHUD";
import { InteractionPanel } from "@/components/temple/InteractionPanel";
import type { AltarActionId } from "@/features/temple/actions";

function LoadingOverlay() {
  return <div className="absolute inset-0 grid place-items-center bg-[#171513] text-sm tracking-wide text-amber-100/80">Đang khởi tạo không gian…</div>;
}

class WebGLErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error("LotusVerse scene initialization failed:", error);
  }

  render() {
    if (this.state.hasError) {
      return <div role="alert" className="grid h-full place-items-center bg-[#171513] p-6 text-center text-amber-100">Không thể khởi tạo không gian 3D. Hãy bật tăng tốc phần cứng hoặc thử trình duyệt hỗ trợ WebGL.</div>;
    }
    return this.props.children;
  }
}

export function TempleCanvas() {
  const [nearby, setNearby] = useState<Interactable | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedAction, setSelectedAction] = useState<AltarActionId | null>(null);
  const [seatedSeatId, setSeatedSeatId] = useState<string | null>(null);
  const updateNearby = useCallback((item: Interactable | null) => {
    setNearby(item);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code === "Escape" && menuOpen) {
        setMenuOpen(false);
        setSelectedAction(null);
        return;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    setSelectedAction(null);
  }, []);

  const openAltarMenu = useCallback(() => {
    setSelectedAction(null);
    setMenuOpen(true);
  }, []);

  return (
    <div className="relative h-full w-full bg-[#171513]">
      <WebGLErrorBoundary>
       <Suspense fallback={<LoadingOverlay />}>
        <Canvas
          camera={{ position: [18, 15, 24], fov: 48, near: 0.1, far: 100 }}
          dpr={[1, 1.75]}
          shadows
          onCreated={({ gl }: { gl: WebGLRenderer }) => {
            gl.setClearColor("#211c18");
          }}
          fallback={<div className="grid h-full place-items-center p-6 text-center text-amber-100">Trình duyệt này không hỗ trợ WebGL.</div>}
        >
          <GameWorld
            locked={menuOpen}
            seated={Boolean(seatedSeatId)}
            occupiedSeatIds={seatedSeatId ? [seatedSeatId] : []}
            onNearbyChange={updateNearby}
            onAltarInteract={openAltarMenu}
            onSeatedChange={setSeatedSeatId}
          />
        </Canvas>
       </Suspense>
      </WebGLErrorBoundary>
      <div className="pointer-events-none absolute left-5 top-5 rounded-full border border-white/10 bg-black/30 px-4 py-2 text-xs tracking-[0.18em] text-amber-50/75 backdrop-blur">LOTUSVERSE <span className="ml-2 tracking-normal text-white/45">Xoay: kéo chuột · Zoom: cuộn</span></div>
      <TempleHUD prompt={menuOpen ? null : seatedSeatId ? "Đứng dậy" : nearby?.label ?? null} />
      <InteractionPanel open={menuOpen} selected={selectedAction} onSelect={setSelectedAction} onBack={() => setSelectedAction(null)} onClose={closeMenu} />
    </div>
  );
}
````

### `src/game/scenes/MainHallScene.tsx`

````tsx
"use client";

import { Lighting } from "@/game/environment/Lighting";
import { MainHall } from "@/game/environment/MainHall";
import { Altar } from "@/game/environment/Altar";
import { TempleMaterialProvider } from "@/game/materials/TempleMaterials";

export function MainHallScene({
  occupiedSeatIds = [],
}: {
  occupiedSeatIds?: readonly string[];
}) {
  return (
    <TempleMaterialProvider>
      <color attach="background" args={["#211c18"]} />
      <Lighting />
      <MainHall occupiedSeatIds={occupiedSeatIds} />
      <Altar />
    </TempleMaterialProvider>
  );
}
````

## Kiến trúc, bàn Tam Bảo và vật phẩm

### `src/game/environment/Altar.tsx`

````tsx
import { AltarTable } from "@/game/environment/AltarTable";
import { BuddhaStatue } from "@/game/entities/BuddhaStatue";
import { altarDisplay } from "@/game/config/altar";
import { IncenseBurner } from "@/game/environment/altar/IncenseBurner";
import { WoodenFish } from "@/game/environment/altar/WoodenFish";
import { FortuneSticks } from "@/game/environment/altar/FortuneSticks";
import { DonationBox } from "@/game/environment/altar/DonationBox";
import { LotusFlower } from "@/game/environment/altar/LotusFlower";
import { AltarLamp } from "@/game/environment/altar/AltarLamp";

export function Altar() {
  return (
    <group name="Altar">
      <AltarTable />
      <BuddhaStatue />
      <group name="Altar tabletop ritual props">
        <IncenseBurner />
        <FortuneSticks />
        {altarDisplay.ritualProps.lotusFlowers.map((config) => <LotusFlower key={config.id} config={config} />)}
        {altarDisplay.ritualProps.altarLamps.map((config) => <AltarLamp key={config.id} config={config} />)}
      </group>
      <WoodenFish />
      <DonationBox />
    </group>
  );
}
````

### `src/game/environment/AltarTable.tsx`

````tsx
"use client";

import { altarDisplay } from "@/game/config/altar";
import { useTempleMaterials } from "@/game/materials/TempleMaterials";

const halfWidth = altarDisplay.table.size[0] / 2;
const halfDepth = altarDisplay.table.size[2] / 2;
const legSize = [0.46, 1.06, 0.46] as const;
const apronFrontZ = halfDepth - 0.15;

const parts = [
  // Four legs reach the same 8 × 1.8 m envelope as the approved altar blockout.
  ...[-1, 1].flatMap((xSide) => [-1, 1].map((zSide) => ({
    position: [xSide * (halfWidth - legSize[0] / 2), 0.55, zSide * (halfDepth - legSize[2] / 2)] as const,
    size: legSize,
    material: "wood" as const,
  }))),
  // Front and rear aprons, kept simple so the table reads as one piece.
  { position: [0, 0.72, apronFrontZ] as const, size: [altarDisplay.table.size[0] - 0.18, 0.62, 0.18] as const, material: "wood" as const },
  { position: [0, 0.72, -apronFrontZ] as const, size: [altarDisplay.table.size[0] - 0.18, 0.62, 0.18] as const, material: "wood" as const },
  // Side aprons connect the legs without expanding the 8 × 1.8 m envelope.
  ...[-1, 1].map((side) => ({
    position: [side * (halfWidth - 0.09), 0.72, 0] as const,
    size: [0.18, 0.62, altarDisplay.table.size[2] - legSize[2]] as const,
    material: "wood" as const,
  })),
  // Low stretchers and a full upper slab preserve the existing table footprint.
  ...[-1, 1].map((side) => ({
    position: [0, 0.19, side * (halfDepth - legSize[2] / 2)] as const,
    size: [altarDisplay.table.size[0] - legSize[0] * 2, 0.18, 0.18] as const,
    material: "wood" as const,
  })),
] as const;

export function AltarTable() {
  const materials = useTempleMaterials();
  const tabletopOffset = [
    altarDisplay.table.tabletop.position[0] - altarDisplay.table.position[0],
    altarDisplay.table.tabletop.position[1] - altarDisplay.table.position[1],
    altarDisplay.table.tabletop.position[2] - altarDisplay.table.position[2],
  ] as const;

  return (
    <group position={altarDisplay.table.position}>
      {parts.map((part, index) => (
        <mesh key={`altar-table-part-${index}`} name={`Altar table structure part ${index + 1}`} position={part.position} castShadow receiveShadow material={materials.wood}>
          <boxGeometry args={part.size} />
        </mesh>
      ))}
      <mesh name="Altar table tabletop" position={tabletopOffset} castShadow receiveShadow material={materials.wood}>
        <boxGeometry args={altarDisplay.table.tabletop.size} />
      </mesh>
      {/* Fine metal-colored edge strips and one restrained front panel. */}
      {[
        tabletopOffset[2] - altarDisplay.table.tabletop.size[2] / 2 + 0.035,
        tabletopOffset[2] + altarDisplay.table.tabletop.size[2] / 2 - 0.035,
      ].map((z, index) => (
        <mesh key={`altar-table-edge-${index}`} name={`Altar table bronze edge ${index + 1}`} position={[0, 1.286, z]} material={materials.bronze}>
          <boxGeometry args={[7.42, 0.025, 0.035]} />
        </mesh>
      ))}
      <mesh name="Altar table cinnabar front panel" position={[0, 0.72, apronFrontZ + 0.096]} material={materials.cinnabar}>
        <boxGeometry args={[2.55, 0.38, 0.025]} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={`altar-panel-rail-${side}`} name={`Altar table bronze panel rail ${side}`} position={[side * 1.34, 0.72, apronFrontZ + 0.109]} material={materials.bronze}>
          <boxGeometry args={[0.035, 0.46, 0.025]} />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <mesh key={`altar-panel-crossbar-${side}`} name={`Altar table bronze panel crossbar ${side}`} position={[0, 0.72 + side * 0.22, apronFrontZ + 0.109]} material={materials.bronze}>
          <boxGeometry args={[2.72, 0.035, 0.025]} />
        </mesh>
      ))}
    </group>
  );
}
````

### `src/game/environment/HallEntrance.tsx`

````tsx
import { useMemo } from "react";
import { hall } from "@/game/config/hall";
import { useTempleMaterials } from "@/game/materials/TempleMaterials";
import { HallBoxes, type HallPartTransform } from "@/game/environment/HallParts";

export function HallEntrance() {
  const materials = useTempleMaterials();
  const frame = hall.doorFrame;
  const lintel = [{
    position: [0, hall.doorHeight + frame.lintelHeight / 2, frame.centerZ] as const,
    scale: [frame.lintelWidth, frame.lintelHeight, frame.depth] as const,
  }];
  const threshold = useMemo<HallPartTransform[]>(() => [
    { position: [0, 0.035, hall.length / 2 + hall.wallThickness / 2], scale: [hall.doorWidth, 0.07, 0.5] },
  ], []);
  const jambs = useMemo<HallPartTransform[]>(() => hall.doorFrameSegments.map(({ position, size }) => ({
    position,
    scale: size,
  })), []);
  const sill = useMemo<HallPartTransform[]>(() => [
    { position: [0, 0.11, hall.length / 2 + 0.75], scale: [hall.doorWidth + 1.2, 0.22, 0.68] },
    { position: [0, 0.22, hall.length / 2 + 1.35], scale: [hall.doorWidth + 0.3, 0.22, 0.56] },
  ], []);

  return <group>
    <HallBoxes items={threshold} material={materials.wood} />
    <HallBoxes items={lintel} material={materials.wood} />
    <HallBoxes items={jambs} material={materials.wood} />
    <HallBoxes items={sill} material={materials.wall} />
  </group>;
}
````

### `src/game/environment/HallParts.tsx`

````tsx
import { useMemo } from "react";
import { BoxGeometry, type Material } from "three";

export type HallPartTransform = {
  position: readonly [number, number, number];
  scale?: readonly [number, number, number];
  rotation?: readonly [number, number, number];
};

export function HallBoxes({ items, material }: { items: readonly HallPartTransform[]; material: Material }) {
  const geometry = useMemo(() => new BoxGeometry(1, 1, 1), []);

  return <>
    {items.map((item, index) => (
      <mesh
        key={index}
        geometry={geometry}
        material={material}
        position={item.position}
        rotation={item.rotation ?? [0, 0, 0]}
        scale={item.scale ?? [1, 1, 1]}
        castShadow
        receiveShadow
      />
    ))}
  </>;
}
````

### `src/game/environment/HallRoof.tsx`

````tsx
import { useMemo } from "react";
import { BufferGeometry, Float32BufferAttribute } from "three";
import { hall } from "@/game/config/hall";
import { useTempleMaterials } from "@/game/materials/TempleMaterials";
import { HallBoxes, type HallPartTransform } from "@/game/environment/HallParts";

function createRoofSurface(side: -1 | 1) {
  const xSegments = 10;
  const zSegments = 32;
  const positions: number[] = [];
  const indices: number[] = [];
  const halfSpan = hall.width / 2 + 0.6;
  const halfLength = hall.length / 2 + 0.55;
  const slope = 0.286;

  for (let zIndex = 0; zIndex <= zSegments; zIndex += 1) {
    const z = -halfLength + (zIndex / zSegments) * halfLength * 2;
    for (let xIndex = 0; xIndex <= xSegments; xIndex += 1) {
      const distanceFromRidge = (xIndex / xSegments) * halfSpan;
      const x = side * distanceFromRidge;
      const endT = Math.max(0, (Math.abs(z) - (hall.length / 2 - 2.2)) / 3.3);
      const cornerT = Math.max(0, (distanceFromRidge - halfSpan + 1.5) / 1.5);
      const upturn = (endT * endT * (3 - 2 * endT) * 0.22) + (cornerT * cornerT * (3 - 2 * cornerT) * 0.1);
      const y = 5.38 + (halfSpan - distanceFromRidge) * slope + upturn;
      positions.push(x, y, z);
    }
  }

  for (let zIndex = 0; zIndex < zSegments; zIndex += 1) {
    for (let xIndex = 0; xIndex < xSegments; xIndex += 1) {
      const a = zIndex * (xSegments + 1) + xIndex;
      const b = a + 1;
      const c = a + xSegments + 1;
      const d = c + 1;
      if (side === 1) indices.push(a, c, b, b, c, d);
      else indices.push(a, b, c, b, d, c);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function HallRoof() {
  const materials = useTempleMaterials();
  const left = useMemo(() => createRoofSurface(-1), []);
  const right = useMemo(() => createRoofSurface(1), []);
  const eaves = useMemo<HallPartTransform[]>(() => [-1, 1].map((side) => ({
    position: [side * 8.55, 5.5, 0], scale: [0.34, 0.34, hall.length + 1.1],
  })), []);
  const ridge = useMemo<HallPartTransform[]>(() => [{
    position: [0, 7.82, 0], scale: [0.42, 0.36, hall.length + 1.1],
  }], []);
  const endTrims = useMemo<HallPartTransform[]>(() => [-1, 1].map((side) => ({
    position: [0, 5.45, side * 12.53], scale: [16.3, 0.24, 0.28],
  })), []);

  return <group>
    {/* Large roof surfaces cast a blocky shadow onto the central path; retain their visible material without shadow-casting. */}
    <mesh name="Hall roof west surface" geometry={left} receiveShadow><primitive object={materials.roof} attach="material" /></mesh>
    <mesh name="Hall roof east surface" geometry={right} receiveShadow><primitive object={materials.roof} attach="material" /></mesh>
    <HallBoxes items={eaves} material={materials.wood} />
    <HallBoxes items={ridge} material={materials.roof} />
    <HallBoxes items={endTrims} material={materials.wood} />
  </group>;
}
````

### `src/game/environment/HallWalls.tsx`

````tsx
import { hall } from "@/game/config/hall";
import { useTempleMaterials } from "@/game/materials/TempleMaterials";
import { DoubleSide, Shape } from "three";

function createGableShape() {
  const shape = new Shape();
  const halfSpan = hall.width / 2 + 0.6;
  const endZ = hall.frontWallZ;
  const slope = 0.286;
  const roofEdgeY = (x: number) => {
    const distanceFromRidge = Math.abs(x);
    const endT = Math.max(0, (Math.abs(endZ) - (hall.length / 2 - 2.2)) / 3.3);
    const cornerT = Math.max(0, (distanceFromRidge - halfSpan + 1.5) / 1.5);
    const smoothEnd = endT * endT * (3 - 2 * endT);
    const smoothCorner = cornerT * cornerT * (3 - 2 * cornerT);
    return 5.38 + (halfSpan - distanceFromRidge) * slope + smoothEnd * 0.22 + smoothCorner * 0.1;
  };

  shape.moveTo(-hall.width / 2, hall.doorHeight);
  shape.lineTo(-hall.width / 2, roofEdgeY(-hall.width / 2));
  for (let x = -hall.width / 2 + 0.5; x <= hall.width / 2; x += 0.5) {
    shape.lineTo(x, roofEdgeY(x));
  }
  shape.lineTo(hall.width / 2, hall.doorHeight);
  shape.closePath();
  return shape;
}

const gableShape = createGableShape();

function Wall({ name, position, size }: {
  name: string;
  position: readonly [number, number, number];
  size: readonly [number, number, number];
}) {
  const materials = useTempleMaterials();
  return <mesh name={name} position={position} castShadow receiveShadow><boxGeometry args={size} /><primitive object={materials.wall} attach="material" /></mesh>;
}

export function HallWalls() {
  const materials = useTempleMaterials();
  return (
    <group>
      <mesh name="Hall floor" position={[0, -0.15, 0]} receiveShadow><boxGeometry args={[hall.width, 0.3, hall.length]} /><primitive object={materials.floor} attach="material" /></mesh>
      {hall.wallSegments.map((wall) => <Wall key={wall.id} name={`Hall wall ${wall.id}`} position={wall.position} size={wall.size} />)}
      <mesh name="Hall front gable" position-z={hall.frontWallZ} castShadow receiveShadow>
        <shapeGeometry args={[gableShape, 2]} />
        <meshStandardMaterial color="#d8c8ac" roughness={0.94} side={DoubleSide} />
      </mesh>
      <mesh name="Hall rear gable" position-z={-hall.frontWallZ} rotation-y={Math.PI} castShadow receiveShadow>
        <shapeGeometry args={[gableShape, 2]} />
        <meshStandardMaterial color="#d8c8ac" roughness={0.94} side={DoubleSide} />
      </mesh>
    </group>
  );
}
````

### `src/game/environment/Lighting.tsx`

````tsx
export function Lighting() {
  return (
    <>
      <ambientLight color="#f8ebd5" intensity={0.78} />
      <hemisphereLight args={["#fff1dd", "#74604c", 1.02]} />
      <directionalLight
        position={[-4, 8, 5]}
        color="#ffe2bd"
        intensity={1.55}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.0002}
      />
    </>
  );
}
````

### `src/game/environment/MainHall.tsx`

````tsx
import { MeditationSeats } from "@/game/entities/MeditationSeat";
import { HallEntrance } from "@/game/environment/HallEntrance";
import { HallRoof } from "@/game/environment/HallRoof";
import { HallWalls } from "@/game/environment/HallWalls";

export function MainHall({
  occupiedSeatIds = [],
}: {
  occupiedSeatIds?: readonly string[];
}) {
  return (
    <group name="Main hall">
      <HallWalls />
      <HallRoof />
      <HallEntrance />
      <MeditationSeats occupiedSeatIds={occupiedSeatIds} />
    </group>
  );
}
````

### `src/game/environment/altar/AltarLamp.tsx`

````tsx
import { Vector2 } from "three";
import { altarDisplay } from "@/game/config/altar";
import { useTempleMaterials } from "@/game/materials/TempleMaterials";

type LampConfig = (typeof altarDisplay.ritualProps.altarLamps)[number];

const profile = [
  new Vector2(0.12, 0),
  new Vector2(0.15, 0.035),
  new Vector2(0.075, 0.09),
  new Vector2(0.055, 0.28),
  new Vector2(0.13, 0.33),
  new Vector2(0.16, 0.38),
  new Vector2(0.12, 0.42),
  new Vector2(0, 0.42),
];

export function AltarLamp({ config }: { config: LampConfig }) {
  const materials = useTempleMaterials();

  return (
    <group name={config.id} position={config.position} rotation={config.rotation} scale={config.scale} userData={{ ritualPropId: config.id }}>
      <mesh name={`${config.id}-stand`} material={materials.bronze} castShadow receiveShadow>
        <latheGeometry args={[profile, 12]} />
      </mesh>
      <mesh name={`${config.id}-shade`} position={[0, 0.46, 0]} scale={[0.11, 0.1, 0.11]} material={materials.lampShade} castShadow>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
    </group>
  );
}
````

### `src/game/environment/altar/DonationBox.tsx`

````tsx
import { altarDisplay } from "@/game/config/altar";
import { useTempleMaterials } from "@/game/materials/TempleMaterials";

export function DonationBox() {
  const materials = useTempleMaterials();
  const config = altarDisplay.ritualProps.donationBox;
  const [width, height, depth] = config.size;
  const bodyHeight = height * 0.84;
  const bodyCenterY = height * 0.48;
  const lidHeight = 0.1;
  const lidCenterY = bodyCenterY + bodyHeight / 2 + lidHeight / 2 - 0.015;

  return (
    <group name={config.id} position={config.position} rotation={config.rotation} userData={{ ritualPropId: config.id }}>
      {[-1, 1].flatMap((xSide) => [-1, 1].map((zSide) => (
        <mesh key={`${xSide}-${zSide}`} name={`${config.id}-foot-${xSide}-${zSide}`} position={[xSide * width * 0.34, 0.065, zSide * depth * 0.31]} material={materials.wood} castShadow>
          <boxGeometry args={[0.13, 0.13, 0.13]} />
        </mesh>
      )))}
      <mesh name={`${config.id}-body`} position={[0, bodyCenterY, 0]} material={materials.wood} castShadow receiveShadow>
        <boxGeometry args={[width * 0.9, bodyHeight, depth * 0.88]} />
      </mesh>
      <mesh name={`${config.id}-lid`} position={[0, lidCenterY, 0]} material={materials.cinnabar} castShadow>
        <boxGeometry args={[width, lidHeight, depth]} />
      </mesh>
      <mesh name={`${config.id}-front-panel`} position={[0, bodyCenterY, depth * 0.445]} material={materials.cinnabar}>
        <boxGeometry args={[width * 0.62, bodyHeight * 0.62, 0.018]} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} name={`${config.id}-panel-rail-${side}`} position={[side * width * 0.32, bodyCenterY, depth * 0.46]} material={materials.bronze}>
          <boxGeometry args={[0.025, bodyHeight * 0.7, 0.025]} />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <mesh key={side} name={`${config.id}-panel-rail-horizontal-${side}`} position={[0, bodyCenterY + side * bodyHeight * 0.34, depth * 0.46]} material={materials.bronze}>
          <boxGeometry args={[width * 0.66, 0.025, 0.025]} />
        </mesh>
      ))}
      <mesh name={`${config.id}-coin-slot`} position={[0, lidCenterY + lidHeight / 2 + 0.004, 0]} material={materials.darkDetail}>
        <boxGeometry args={[width * 0.32, 0.008, 0.035]} />
      </mesh>
    </group>
  );
}
````

### `src/game/environment/altar/FortuneSticks.tsx`

````tsx
import { Vector2 } from "three";
import { altarDisplay } from "@/game/config/altar";
import { useTempleMaterials } from "@/game/materials/TempleMaterials";

const holderProfile = [
  new Vector2(0, 0.02),
  new Vector2(0.16, 0.02),
  new Vector2(0.18, 0.04),
  new Vector2(0.18, 0.08),
  new Vector2(0.18, 0.32),
  new Vector2(0.2, 0.36),
  new Vector2(0.2, 0.4),
  new Vector2(0.17, 0.42),
  new Vector2(0.15, 0.39),
  new Vector2(0.15, 0.1),
  new Vector2(0, 0.1),
];

export function FortuneSticks() {
  const materials = useTempleMaterials();
  const config = altarDisplay.ritualProps.fortuneSticks;

  return (
    <group name={config.id} position={config.position} rotation={config.rotation} userData={{ ritualPropId: config.id }}>
      <mesh name={`${config.id}-holder`} material={materials.wood} castShadow receiveShadow>
        <latheGeometry args={[holderProfile, 14]} />
      </mesh>
      <mesh name={`${config.id}-inner`} position={[0, 0.105, 0]} material={materials.darkDetail}>
        <cylinderGeometry args={[0.148, 0.148, 0.012, 12]} />
      </mesh>
      {[0.055, 0.38, 0.405].map((y) => (
        <mesh key={y} name={`${config.id}-bronze-band-${y}`} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.bronze}>
          <torusGeometry args={[y === 0.405 ? 0.185 : 0.18, 0.012, 5, 14]} />
        </mesh>
      ))}
      <mesh name={`${config.id}-rim`} position={[0, 0.412, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.bronze}>
        <torusGeometry args={[0.176, 0.014, 5, 14]} />
      </mesh>
      {Array.from({ length: config.stickCount }, (_, index) => {
        const angle = (index / config.stickCount) * Math.PI * 2;
        return (
          <mesh
            key={index}
            name={`${config.id}-stick-${index + 1}`}
            position={[Math.cos(angle) * 0.075, 0.49 + (index % 2) * 0.02, Math.sin(angle) * 0.075]}
            rotation={[Math.sin(angle) * 0.1, 0, Math.cos(angle) * 0.1]}
            material={materials.bamboo}
            userData={{ ritualPropId: `${config.id}-stick-${index + 1}` }}
          >
            <cylinderGeometry args={[0.012, 0.017, 0.5, 6]} />
          </mesh>
        );
      })}
    </group>
  );
}
````

### `src/game/environment/altar/IncenseBurner.tsx`

````tsx
import { Vector2 } from "three";
import { altarDisplay } from "@/game/config/altar";
import { useTempleMaterials } from "@/game/materials/TempleMaterials";

const profile = [
  new Vector2(0, 0.06),
  new Vector2(0.12, 0.06),
  new Vector2(0.16, 0.04),
  new Vector2(0.16, 0.015),
  new Vector2(0.19, 0.015),
  new Vector2(0.19, 0.05),
  new Vector2(0.13, 0.085),
  new Vector2(0.16, 0.12),
  new Vector2(0.205, 0.18),
  new Vector2(0.22, 0.24),
  new Vector2(0.22, 0.285),
  new Vector2(0.2, 0.32),
  new Vector2(0.18, 0.33),
  new Vector2(0.17, 0.295),
  new Vector2(0.18, 0.26),
  new Vector2(0.16, 0.2),
  new Vector2(0.12, 0.16),
  new Vector2(0, 0.16),
];

export function IncenseBurner() {
  const materials = useTempleMaterials();
  const config = altarDisplay.ritualProps.incenseBurner;

  return (
    <group name={config.id} position={config.position} rotation={config.rotation} userData={{ ritualPropId: config.id }}>
      <mesh name={`${config.id}-body`} material={materials.bronze} castShadow receiveShadow>
        <latheGeometry args={[profile, 16]} />
      </mesh>
      <mesh name={`${config.id}-rim`} position={[0, 0.325, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.bronze}>
        <torusGeometry args={[0.185, 0.02, 6, 16]} />
      </mesh>
      <mesh name={`${config.id}-ash`} position={[0, 0.18, 0]} material={materials.darkDetail}>
        <cylinderGeometry args={[0.12, 0.12, 0.015, 12]} />
      </mesh>
      {Array.from({ length: config.incenseCount }, (_, index) => {
        const positions = [-0.06, 0, 0.06];
        const x = positions[index];
        const z = index === 1 ? 0.025 : -0.025;
        return (
          <mesh key={index} name={`${config.id}-stick-${index + 1}`} position={[x, 0.43, z]} rotation={[0.08, 0, (index - 1) * 0.13]} material={materials.bamboo} userData={{ ritualPropId: `${config.id}-stick-${index + 1}` }}>
            <cylinderGeometry args={[0.012, 0.017, 0.52, 6]} />
          </mesh>
        );
      })}
    </group>
  );
}
````

### `src/game/environment/altar/LotusFlower.tsx`

````tsx
import { useMemo } from "react";
import { SphereGeometry } from "three";
import { altarDisplay } from "@/game/config/altar";
import { useTempleMaterials } from "@/game/materials/TempleMaterials";

type LotusConfig = (typeof altarDisplay.ritualProps.lotusFlowers)[number];

export function LotusFlower({ config }: { config: LotusConfig }) {
  const materials = useTempleMaterials();
  const petalGeometry = useMemo(() => new SphereGeometry(1, 8, 6), []);

  return (
    <group name={config.id} position={config.position} rotation={config.rotation} userData={{ ritualPropId: config.id }}>
      <mesh name={`${config.id}-stem`} position={[0, 0.13, 0]} material={materials.bamboo} castShadow>
        <cylinderGeometry args={[0.018, 0.024, 0.26, 6]} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} name={`${config.id}-leaf-${side}`} position={[side * 0.11, 0.12, 0]} rotation={[0, side * 0.45, side * 0.28]} scale={[0.13, 0.025, 0.06]} geometry={petalGeometry} material={materials.bamboo} />
      ))}
      {Array.from({ length: 7 }, (_, index) => {
        const angle = (index / 7) * Math.PI * 2;
        return (
          <mesh
            key={index}
            name={`${config.id}-petal-${index + 1}`}
            position={[Math.cos(angle) * 0.09, 0.29, Math.sin(angle) * 0.09]}
            rotation={[0, -angle, 0]}
            scale={[0.08, 0.035, 0.15]}
            geometry={petalGeometry}
            material={materials.lotusPetal}
            castShadow
          />
        );
      })}
      {Array.from({ length: 5 }, (_, index) => {
        const angle = ((index + 0.5) / 5) * Math.PI * 2;
        return (
          <mesh
            key={`inner-${index}`}
            name={`${config.id}-inner-petal-${index + 1}`}
            position={[Math.cos(angle) * 0.045, 0.34, Math.sin(angle) * 0.045]}
            rotation={[0, -angle, 0]}
            scale={[0.06, 0.03, 0.12]}
            geometry={petalGeometry}
            material={materials.lotusPetal}
            castShadow
          />
        );
      })}
      <mesh name={`${config.id}-center`} position={[0, 0.375, 0]} geometry={petalGeometry} scale={[0.075, 0.04, 0.075]} material={materials.bronze} />
    </group>
  );
}
````

### `src/game/environment/altar/WoodenFish.tsx`

````tsx
import { altarDisplay } from "@/game/config/altar";
import { useTempleMaterials } from "@/game/materials/TempleMaterials";

export function WoodenFish() {
  const materials = useTempleMaterials();
  const config = altarDisplay.ritualProps.woodenFish;
  const platformHeight = config.platformHeight;

  return (
    <group name={config.id} position={config.position} rotation={config.rotation} userData={{ ritualPropId: config.id }}>
      <mesh name={`${config.id}-platform`} position={[0, platformHeight / 2, 0]} material={materials.cinnabar} castShadow receiveShadow>
        <cylinderGeometry args={[0.37, 0.41, platformHeight, 12]} />
      </mesh>
      <mesh name={`${config.id}-platform-rim`} position={[0, platformHeight - 0.01, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.bronze}>
        <torusGeometry args={[0.37, 0.012, 5, 16]} />
      </mesh>
      <mesh name={`${config.id}-body`} position={[0, 0.3, 0]} scale={[0.3, 0.18, 0.22]} material={materials.wood} castShadow receiveShadow>
        <sphereGeometry args={[1, 16, 10]} />
      </mesh>
      <mesh name={`${config.id}-mouth-ridge`} position={[0, 0.3, 0.215]} scale={[0.82, 0.62, 1]} material={materials.darkDetail}>
        <torusGeometry args={[0.085, 0.012, 6, 16]} />
      </mesh>
      <mesh name={`${config.id}-mouth-opening`} position={[0, 0.3, 0.222]} scale={[0.048, 0.018, 0.008]} material={materials.darkDetail}>
        <sphereGeometry args={[1, 10, 8]} />
      </mesh>
      <group name={`${config.id}-beater`} userData={{ ritualPropId: `${config.id}-beater` }}>
        <mesh position={[0.49, platformHeight + 0.035, 0.02]} rotation={[0, 0, Math.PI / 2]} material={materials.wood} castShadow>
          <cylinderGeometry args={[0.022, 0.022, 0.36, 8]} />
        </mesh>
        <mesh position={[0.69, platformHeight + 0.045, 0.02]} material={materials.wood} castShadow>
          <sphereGeometry args={[0.065, 8, 6]} />
        </mesh>
      </group>
    </group>
  );
}
````

## Tượng Phật, nhân vật, đệm thiền và vật liệu

### `src/game/entities/BuddhaStatue.tsx`

````tsx
"use client";

import { Component, Suspense, useEffect, useMemo, type ReactNode } from "react";
import { useGLTF } from "@react-three/drei";
import { Box3, Mesh, MeshStandardMaterial, Vector3 } from "three";
import { altarDisplay } from "@/game/config/altar";

function PlaceholderStatue() {
  const fallbackBronze = useMemo(() => new MeshStandardMaterial({
    color: altarDisplay.buddha.bronze.color,
    metalness: altarDisplay.buddha.bronze.metalness,
    roughness: altarDisplay.buddha.bronze.roughness,
  }), []);
  return (
    <group name="Buddha statue fallback">
      <mesh name="Buddha fallback pedestal" position={[0, 0.28, 0]} castShadow material={fallbackBronze}>
        <cylinderGeometry args={[0.28, 0.4, 0.56, 8]} />
      </mesh>
      <mesh name="Buddha fallback figure" position={[0, 0.66, 0]} castShadow material={fallbackBronze}>
        <sphereGeometry args={[0.2, 16, 12]} />
      </mesh>
    </group>
  );
}

function LoadedBuddha() {
  const { scene } = useGLTF(altarDisplay.buddha.asset);
  const antiqueBronze = useMemo(() => new MeshStandardMaterial({
    color: altarDisplay.buddha.bronze.color,
    metalness: altarDisplay.buddha.bronze.metalness,
    roughness: altarDisplay.buddha.bronze.roughness,
  }), []);
  useEffect(() => () => antiqueBronze.dispose(), [antiqueBronze]);
  const clone = useMemo(() => {
    const model = scene.clone(true);
    let meshIndex = 0;
    model.traverse((object) => {
      if (object instanceof Mesh) {
        meshIndex += 1;
        object.name = object.name ? `Buddha statue / ${object.name}` : `Buddha statue mesh ${meshIndex}`;
        object.material = antiqueBronze;
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });
    return model;
  }, [scene, antiqueBronze]);
  const fit = useMemo(() => {
    clone.updateMatrixWorld(true);
    const bounds = new Box3().setFromObject(clone);
    const size = bounds.getSize(new Vector3());
    const center = bounds.getCenter(new Vector3());
    const scale = Math.min(
      altarDisplay.buddha.targetHeight / size.y,
      altarDisplay.buddha.maxFootprint[0] / size.x,
      altarDisplay.buddha.maxFootprint[1] / size.z,
    );
    return { scale, center, minY: bounds.min.y };
  }, [clone]);

  return (
    <primitive
      object={clone}
      name="Buddha statue GLB model"
      scale={fit.scale}
      position={[-fit.center.x * fit.scale, -fit.minY * fit.scale, -fit.center.z * fit.scale]}
    />
  );
}

class ModelErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.warn("LotusVerse Buddha prototype could not be loaded; showing fallback placeholder.", error);
  }

  render() {
    return this.state.failed ? <PlaceholderStatue /> : this.props.children;
  }
}

export function BuddhaStatue() {
  return (
    <group name="Buddha statue" position={altarDisplay.buddha.position} rotation={[0, altarDisplay.buddha.rotationY, 0]}>
      <ModelErrorBoundary>
        <Suspense fallback={<PlaceholderStatue />}>
          <LoadedBuddha />
        </Suspense>
      </ModelErrorBoundary>
    </group>
  );
}
````

### `src/game/entities/MeditationSeat.tsx`

````tsx
import { meditationSeatLayout } from "@/game/config/seats";
import { useTempleMaterials } from "@/game/materials/TempleMaterials";

export function MeditationSeat({ id, position, occupied }: { id: string; position: readonly [number, number, number]; occupied: boolean }) {
  const materials = useTempleMaterials();
  return (
    <group name={`Meditation seat ${id}`} position={position}>
      <mesh name={`Meditation seat ${id} base`} position-y={0.12} receiveShadow><cylinderGeometry args={[0.55, 0.55, 0.22, 16]} /><primitive object={occupied ? materials.occupiedCushionBase : materials.cushionBase} attach="material" /></mesh>
      <mesh name={`Meditation seat ${id} cushion`} position-y={0.245}><cylinderGeometry args={[0.43, 0.43, 0.035, 16]} /><primitive object={occupied ? materials.occupiedCushionTop : materials.cushionTop} attach="material" /></mesh>
    </group>
  );
}

export function MeditationSeats({ occupiedSeatIds = [] }: { occupiedSeatIds?: readonly string[] }) {
  const occupied = new Set(occupiedSeatIds);
  return <>{meditationSeatLayout.map((seat) => <MeditationSeat key={seat.id} id={seat.id} position={seat.position} occupied={occupied.has(seat.id)} />)}</>;
}
````

### `src/game/entities/Player.tsx`

````tsx
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils, type Group } from "three";
import { hall } from "@/game/config/hall";
import { playerConfig } from "@/game/config/player";
import { usePlayerControls } from "@/game/controllers/usePlayerControls";
import { useFollowCamera } from "@/game/controllers/useFollowCamera";
import { resolveMovement } from "@/game/systems/collision";
import { calculateMovementDelta } from "@/game/systems/movement";
import type { Interactable, PlayerState } from "@/game/types/game";
import { findInteractable } from "@/game/systems/interaction";
import { claimSeat, createMeditationSeats, findStandingPosition, getAvailableSeatInteractions, releaseSeat } from "@/game/systems/seating";
import type { MeditationSeat } from "@/game/types/game";

const altarInteractable: Interactable = {
  id: "main-altar",
  type: "altar",
  label: "Hành lễ tại bàn Tam Bảo",
  position: hall.interactionZone.center,
  zone: hall.interactionZone,
  range: 2.6,
  enabled: true,
};

const playerId = "local-player";

export function Player({ locked, seated, onNearbyChange, onAltarInteract, onSeatedChange }: {
  locked: boolean;
  seated: boolean;
  onNearbyChange: (item: Interactable | null) => void;
  onAltarInteract: () => void;
  onSeatedChange: (seatId: string | null) => void;
}) {
  const actor = useRef<Group>(null);
  const seats = useRef<MeditationSeat[] | null>(null);
  if (!seats.current) seats.current = createMeditationSeats();
  const controls = usePlayerControls(!locked && !seated, !locked);
  const cameraYaw = useFollowCamera(actor, !locked);
  const state = useRef<PlayerState>("idle");
  const facing = useRef<number>(hall.spawn.facing);
  const nearbyId = useRef<string | null>(null);
  const handledPress = useRef(0);
  const seatedId = useRef<string | null>(null);
  const body = useRef<Group>(null);
  const seatedFigure = useRef<Group>(null);

  useFrame((_, delta) => {
    const group = actor.current;
    if (!group) return;
    const availableSeats = getAvailableSeatInteractions(seats.current ?? []);
    const nearby = state.current === "sitting" ? null : findInteractable(group.position.x, group.position.y, group.position.z, [altarInteractable, ...availableSeats]);
    if (nearby?.id !== nearbyId.current) {
      nearbyId.current = nearby?.id ?? null;
      onNearbyChange(nearby);
    }
    if (controls.interactionPress.current !== handledPress.current) {
      handledPress.current = controls.interactionPress.current;
      if (!locked && state.current === "sitting" && seatedId.current) {
        const seat = seats.current?.find((candidate) => candidate.id === seatedId.current);
        const standPosition = seat && findStandingPosition(seat, playerConfig.radius, hall.colliders);
        if (seat && standPosition && releaseSeat(seats.current ?? [], seat.id, playerId)) {
          group.position.set(standPosition[0], 0, standPosition[1]);
          seatedId.current = null;
          state.current = "idle";
          onSeatedChange(null);
        }
      } else if (!locked && state.current !== "sitting" && nearby?.enabled) {
        if (nearby.type === "altar") onAltarInteract();
        if (nearby.type === "meditation-seat") {
          const seat = claimSeat(seats.current ?? [], nearby.id, playerId);
          if (seat) {
            group.position.set(seat.position[0], seat.position[1], seat.position[2]);
            facing.current = seat.rotation;
            group.rotation.y = seat.rotation;
            seatedId.current = seat.id;
            state.current = "sitting";
            onSeatedChange(seat.id);
          }
        }
      }
    }
    if (locked || state.current === "sitting") {
      if (body.current) body.current.visible = false;
      if (seatedFigure.current) seatedFigure.current.visible = state.current === "sitting";
      if (group) group.userData.state = state.current;
      return;
    }
    if (body.current) body.current.visible = true;
    if (seatedFigure.current) seatedFigure.current.visible = false;
    const dt = Math.min(delta, 0.25);
    const pressed = controls.keys.current;
    const forward = Number(pressed.has("KeyW") || pressed.has("ArrowUp")) - Number(pressed.has("KeyS") || pressed.has("ArrowDown"));
    const strafe = Number(pressed.has("KeyD") || pressed.has("ArrowRight")) - Number(pressed.has("KeyA") || pressed.has("ArrowLeft"));
    const moving = forward !== 0 || strafe !== 0;
    const yaw = cameraYaw.current;
    const speed = pressed.has("ShiftLeft") || pressed.has("ShiftRight") ? playerConfig.runSpeed : playerConfig.walkSpeed;
    const movementDelta = calculateMovementDelta(forward, strafe, yaw, speed, dt);
    const next = resolveMovement(group.position.x, group.position.z, movementDelta.x, movementDelta.z, playerConfig.radius, hall.colliders);
    // Keep the player inside the current hall while leaving the doorway physically open for the courtyard step.
    group.position.set(MathUtils.clamp(next.x, -7.45, 7.45), 0, MathUtils.clamp(next.z, -11.45, 11.25));

    if (moving) {
      facing.current = Math.atan2(-movementDelta.x, -movementDelta.z);
      state.current = pressed.has("ShiftLeft") || pressed.has("ShiftRight") ? "running" : "walking";
      group.rotation.y = MathUtils.damp(group.rotation.y, facing.current, 12, dt);
    } else state.current = "idle";
    group.userData.state = state.current;
  });

  return (
    <group ref={actor} name="player-actor" position={[hall.spawn.x, hall.spawn.y, hall.spawn.z]} rotation-y={hall.spawn.facing}>
      {/* Faceless low-poly blockout, 1.7 m total height, front faces local -Z. */}
      <group ref={body}>
        <mesh name="Player torso" position={[0, 0.55, 0]} castShadow><capsuleGeometry args={[0.31, 0.58, 5, 10]} /><meshStandardMaterial color="#46675c" roughness={0.76} /></mesh>
        <mesh name="Player head" position={[0, 1.48, 0]} castShadow><sphereGeometry args={[0.22, 16, 12]} /><meshStandardMaterial color="#d4ad83" roughness={0.8} /></mesh>
        <mesh name="Player facing marker" position={[0, 1.47, -0.205]}><sphereGeometry args={[0.035, 8, 8]} /><meshStandardMaterial color="#29221c" /></mesh>
      </group>
      <group ref={seatedFigure} visible={false}>
        <mesh name="Player seated body" position={[0, 0.43, 0]} rotation-x={Math.PI / 2} castShadow><capsuleGeometry args={[0.28, 0.38, 5, 10]} /><meshStandardMaterial color="#46675c" roughness={0.76} /></mesh>
        <mesh name="Player seated head" position={[0, 0.78, -0.08]} castShadow><sphereGeometry args={[0.2, 16, 12]} /><meshStandardMaterial color="#d4ad83" roughness={0.8} /></mesh>
      </group>
    </group>
  );
}
````

### `src/game/materials/TempleMaterials.tsx`

````tsx
"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { DataTexture, DoubleSide, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace, Texture, TextureLoader, type WebGLRenderer } from "three";
import { useThree } from "@react-three/fiber";
import { altarDisplay } from "@/game/config/altar";

type Maps = {
  woodColor: Texture | null;
  woodRoughness: Texture | null;
};

type TempleMaterialSet = {
  floor: MeshStandardMaterial;
  wall: MeshStandardMaterial;
  roof: MeshStandardMaterial;
  wood: MeshStandardMaterial;
  bronze: MeshStandardMaterial;
  cinnabar: MeshStandardMaterial;
  bamboo: MeshStandardMaterial;
  lotusPetal: MeshStandardMaterial;
  darkDetail: MeshStandardMaterial;
  lampShade: MeshStandardMaterial;
  cushionBase: MeshStandardMaterial;
  cushionTop: MeshStandardMaterial;
  occupiedCushionBase: MeshStandardMaterial;
  occupiedCushionTop: MeshStandardMaterial;
};

const MaterialContext = createContext<TempleMaterialSet | null>(null);

const textureSources = {
  woodColor: "/assets/textures/wood_planks_diff_1k.jpg",
  woodRoughness: "/assets/textures/wood_planks_rough_1k.jpg",
} as const;

function createFloorTileTexture() {
  const size = 256;
  const tileSize = 32;
  const grout = 2;
  const colors = [
    [164, 112, 82],
    [171, 119, 88],
    [158, 106, 78],
    [167, 115, 84],
  ] as const;
  const data = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const localX = x % tileSize;
      const localY = y % tileSize;
      const isGrout = localX < grout || localY < grout;
      const tileIndex = (Math.floor(x / tileSize) + Math.floor(y / tileSize) * 3) % colors.length;
      const color = isGrout ? [112, 91, 72] : colors[tileIndex];
      const pixel = (y * size + x) * 4;
      data[pixel] = color[0];
      data[pixel + 1] = color[1];
      data[pixel + 2] = color[2];
      data[pixel + 3] = 255;
    }
  }

  const texture = new DataTexture(data, size, size);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(4, 6);
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

function prepareTexture(texture: Texture | null, renderer: WebGLRenderer, repeat: readonly [number, number], isColor: boolean) {
  if (!texture) return;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(repeat[0], repeat[1]);
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  if (isColor) texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
}

export function TempleMaterialProvider({ children }: { children: ReactNode }) {
  const renderer = useThree((state) => state.gl);
  const [maps, setMaps] = useState<Maps>({
    woodColor: null,
    woodRoughness: null,
  });

  useEffect(() => {
    const loader = new TextureLoader();
    let active = true;
    let loadedMaps: Maps | null = null;

    void Promise.all(Object.entries(textureSources).map(async ([key, url]) => {
      try {
        return [key, await loader.loadAsync(url)] as const;
      } catch (error) {
        console.warn(`LotusVerse texture unavailable (${url}); using fallback material.`, error);
        return [key, null] as const;
      }
    })).then((entries) => {
      const result = Object.fromEntries(entries) as Maps;
      if (!active) {
        Object.values(result).forEach((texture) => texture?.dispose());
        return;
      }

      prepareTexture(result.woodColor, renderer, [2, 2], true);
      prepareTexture(result.woodRoughness, renderer, [2, 2], false);
      loadedMaps = result;
      setMaps(result);
    });

    return () => {
      active = false;
      Object.values(loadedMaps ?? {}).forEach((texture) => texture?.dispose());
    };
  }, [renderer]);

  const materials = useMemo<TempleMaterialSet>(() => {
    const floorMap = createFloorTileTexture();
    const result: TempleMaterialSet = {
      floor: new MeshStandardMaterial({ map: floorMap, color: "#f0d5b8", roughness: 0.96 }),
      wall: new MeshStandardMaterial({ color: "#d8c8ac", roughness: 0.94 }),
      roof: new MeshStandardMaterial({ color: "#a64f36", roughness: 0.91, side: DoubleSide }),
      wood: new MeshStandardMaterial({ map: maps.woodColor, roughnessMap: maps.woodRoughness, color: "#87583d", roughness: 0.88 }),
      bronze: new MeshStandardMaterial({ color: altarDisplay.colors.bronze, metalness: 0.68, roughness: 0.48 }),
      cinnabar: new MeshStandardMaterial({ color: altarDisplay.colors.cinnabar, roughness: 0.72 }),
      bamboo: new MeshStandardMaterial({ color: "#c5a36b", roughness: 0.82 }),
      lotusPetal: new MeshStandardMaterial({ color: "#bd6570", roughness: 0.72 }),
      darkDetail: new MeshStandardMaterial({ color: "#35251d", roughness: 0.92 }),
      lampShade: new MeshStandardMaterial({ color: "#fff0c9", emissive: "#c9782c", emissiveIntensity: 0.45, metalness: 0.05, roughness: 0.38 }),
      cushionBase: new MeshStandardMaterial({ color: "#713c32", roughness: 0.98 }),
      cushionTop: new MeshStandardMaterial({ color: "#b96849", roughness: 0.98 }),
      occupiedCushionBase: new MeshStandardMaterial({ color: "#59413b", roughness: 0.98 }),
      occupiedCushionTop: new MeshStandardMaterial({ color: "#8a6559", roughness: 0.98 }),
    };
    return result;
  }, [maps]);

  useEffect(() => () => {
    Object.values(materials).forEach((material) => {
      const materialMaps = [material.map, material.roughnessMap];
      material.dispose();
      materialMaps.forEach((texture) => {
        if (texture?.image && texture instanceof DataTexture) texture.dispose();
      });
    });
  }, [materials]);

  return <MaterialContext.Provider value={materials}>{children}</MaterialContext.Provider>;
}

export function useTempleMaterials() {
  const materials = useContext(MaterialContext);
  if (!materials) throw new Error("useTempleMaterials must be used inside TempleMaterialProvider");
  return materials;
}
````

## Kích thước, tọa độ và kiểu dữ liệu

### `src/game/config/altar.ts`

````ts
import { hall } from "./hall.ts";

const [altarX, , altarZ] = hall.altar.position;

export const altarDisplay = {
  table: {
    position: [altarX, 0, altarZ] as const,
    size: [hall.altar.width, hall.altar.height, hall.altar.depth] as const,
    tabletop: {
      position: [altarX, 1.2, altarZ] as const,
      size: [7.5, 0.16, 3.8] as const,
    },
  },
  buddha: {
    asset: "/assets/models/altar/kamakura-great-buddha-statue.glb",
    // The verified front view faces +Z without additional yaw.
    rotationY: 0,
    position: [altarX, 1.28, altarZ - 0.18] as const,
    targetHeight: 3.4,
    maxFootprint: [3.5, 3.1] as const,
    bronze: { color: "#704b2e", metalness: 0.78, roughness: 0.5 },
  },
  ritualProps: {
    incenseBurner: {
      id: "incense-burner",
      position: [altarX, 1.28, altarZ + 1.67] as const,
      rotation: [0, 0, 0] as const,
      footprint: [0.46, 0.46] as const,
      height: 0.72,
      incenseCount: 3,
    },
    woodenFish: {
      id: "wooden-fish",
      position: [-2.3, 0, altarZ + 2.95] as const,
      rotation: [0, 0, 0] as const,
      footprint: [1.52, 0.86] as const,
      height: 0.52,
      platformHeight: 0.12,
    },
    fortuneSticks: {
      id: "fortune-sticks",
      position: [2.05, 1.28, altarZ + 1.45] as const,
      rotation: [0, 0, 0] as const,
      footprint: [0.48, 0.48] as const,
      height: 0.76,
      stickCount: 7,
    },
    donationBox: {
      id: "donation-box",
      position: [4.65, 0, altarZ] as const,
      rotation: [0, 0, 0] as const,
      footprint: [1, 0.78] as const,
      height: 0.98,
      size: [0.82, 0.96, 0.66] as const,
    },
    lotusFlowers: [
      { id: "lotus-left", position: [-2.3, 1.28, altarZ + 0.5] as const, rotation: [0, 0, 0] as const, footprint: [0.58, 0.58] as const, height: 0.44 },
      { id: "lotus-right", position: [2.3, 1.28, altarZ + 0.5] as const, rotation: [0, 0, 0] as const, footprint: [0.58, 0.58] as const, height: 0.44 },
    ],
    altarLamps: [
      { id: "altar-lamp-left", position: [-3.15, 1.28, altarZ + 0.25] as const, rotation: [0, 0, 0] as const, scale: 1.35, footprint: [0.56, 0.56] as const, height: 0.76 },
      { id: "altar-lamp-right", position: [3.15, 1.28, altarZ + 0.25] as const, rotation: [0, 0, 0] as const, scale: 1.35, footprint: [0.56, 0.56] as const, height: 0.76 },
    ],
  },
  colors: {
    cinnabar: "#7b2925",
    bronze: "#b68a45",
  },
} as const;
````

### `src/game/config/hall.ts`

````ts
const width = 16;
const length = 24;
const wallThickness = 0.35;
const doorWidth = 4;
const doorHeight = 4.2;
const doorFrameThickness = 0.16;
const wallCenterY = doorHeight / 2;
const sideWallCenterX = width / 2 - wallThickness / 2;
const endWallCenterZ = length / 2 - wallThickness / 2;
const frontWallSegmentWidth = (width - doorWidth) / 2;
const frontWallSegmentCenterX = doorWidth / 2 + frontWallSegmentWidth / 2;
const doorFrameCenterZ = length / 2 + wallThickness / 2;
const doorFrameSegments = [
  {
    id: "left-door-jamb",
    position: [-(doorWidth / 2 + doorFrameThickness / 2), doorHeight / 2, doorFrameCenterZ] as const,
    size: [doorFrameThickness, doorHeight, wallThickness] as const,
  },
  {
    id: "right-door-jamb",
    position: [doorWidth / 2 + doorFrameThickness / 2, doorHeight / 2, doorFrameCenterZ] as const,
    size: [doorFrameThickness, doorHeight, wallThickness] as const,
  },
] as const;

const wallSegments = [
  { id: "left-wall", position: [-sideWallCenterX, wallCenterY, 0] as const, size: [wallThickness, doorHeight, length] as const },
  { id: "right-wall", position: [sideWallCenterX, wallCenterY, 0] as const, size: [wallThickness, doorHeight, length] as const },
  { id: "back-wall", position: [0, wallCenterY, -endWallCenterZ] as const, size: [width, doorHeight, wallThickness] as const },
  { id: "front-left-wall", position: [-frontWallSegmentCenterX, wallCenterY, endWallCenterZ] as const, size: [frontWallSegmentWidth, doorHeight, wallThickness] as const },
  { id: "front-right-wall", position: [frontWallSegmentCenterX, wallCenterY, endWallCenterZ] as const, size: [frontWallSegmentWidth, doorHeight, wallThickness] as const },
] as const;

export const hall = {
  width,
  length,
  height: 8,
  wallThickness,
  doorWidth,
  doorHeight,
  doorFrame: {
    thickness: doorFrameThickness,
    depth: wallThickness,
    centerZ: doorFrameCenterZ,
    lintelWidth: doorWidth,
    lintelHeight: 0.32,
  },
  doorFrameSegments,
  frontWallZ: endWallCenterZ,
  frontWallSegments: [wallSegments[3], wallSegments[4]] as const,
  wallSegments,
  centerAisleWidth: 3,
  // Three.js characters face local -Z by default, toward the altar.
  spawn: { x: 0, y: 0, z: 9.5, facing: 0 },
  altar: { position: [0, 0, -8.7] as const, width: 8, depth: 4, height: 1.15 },
  interactionZone: { center: [0, 0, -5.45] as const, size: [8, 2.2, 2.4] as const },
  seatRows: [-2.8, -0.8, 1.2, 3.2, 5.2] as const,
  seatColumns: [3.05, 5.1] as const,
  colliders: [
    ...wallSegments,
    ...doorFrameSegments,
    { id: "altar", position: [0, 0.58, -8.7] as const, size: [8, 1.15, 4] as const },
  ],
} as const;
````

### `src/game/config/player.ts`

````ts
export const playerConfig = {
  height: 1.7,
  radius: 0.3,
  walkSpeed: 2,
  runSpeed: 4,
  cameraDistance: 6.5,
  cameraHeight: 1.15,
  cameraLookHeight: 1.2,
  cameraMinDistance: 3.5,
  cameraMaxDistance: 10,
  cameraMinPitch: 0.12,
  cameraMaxPitch: 1.05,
  cameraSensitivity: 0.005,
} as const;
````

### `src/game/config/seats.ts`

````ts
import { hall } from "./hall.ts";

export const meditationSeatLayout = hall.seatRows.flatMap((z, row) => hall.seatColumns.flatMap((x, column) => ([
  { id: `meditation-left-${row + 1}-${column + 1}`, side: "left" as const, position: [-x, 0, z] as const, rotation: 0, interactionRange: 1.5 },
  { id: `meditation-right-${row + 1}-${column + 1}`, side: "right" as const, position: [x, 0, z] as const, rotation: 0, interactionRange: 1.5 },
])));
````

### `src/game/types/game.ts`

````ts
export type PlayerState = "idle" | "walking" | "running" | "sitting";

export type Collider = {
  id: string;
  position: readonly [number, number, number];
  size: readonly [number, number, number];
};

export type InteractableType = "altar" | "meditation-seat" | "release-point";

export type Interactable = {
  id: string;
  type: InteractableType;
  label: string;
  position: readonly [number, number, number];
  zone: { center: readonly [number, number, number]; size: readonly [number, number, number] };
  range: number;
  enabled: boolean;
};

export type MeditationSeat = {
  id: string;
  position: readonly [number, number, number];
  rotation: number;
  interactionRange: number;
  occupiedBy: string | null;
};
````

## Điều khiển, tương tác và giao diện liên quan

### `src/components/temple/InteractionPanel.tsx`

````tsx
"use client";

import { altarActions, type AltarActionId } from "@/features/temple/actions";

type Props = {
  open: boolean;
  selected: AltarActionId | null;
  onSelect: (id: AltarActionId) => void;
  onBack: () => void;
  onClose: () => void;
};

export function InteractionPanel({ open, selected, onSelect, onBack, onClose }: Props) {
  if (!open) return null;
  const action = altarActions.find((item) => item.id === selected);
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/35 p-4" role="presentation">
      <section role="dialog" aria-modal="true" aria-labelledby="altar-title" className="w-full max-w-md rounded-2xl border border-amber-100/15 bg-[#211b16]/95 p-6 text-amber-50 shadow-2xl backdrop-blur-md">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] text-amber-200/60">LotusVerse · Chánh điện</p>
            <h2 id="altar-title" className="mt-2 text-xl font-medium">{action ? action.label : "Hành lễ tại bàn Tam Bảo"}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Đóng menu" className="rounded-lg px-3 py-1 text-xl text-amber-100/65 hover:bg-white/10 hover:text-white">×</button>
        </div>
        {action ? (
          <div className="mt-6 rounded-xl border border-amber-100/10 bg-black/15 p-5">
            <p className="text-sm leading-6 text-amber-50/75">Chức năng này sẽ được triển khai trong giai đoạn sau.</p>
            <button type="button" onClick={onBack} className="mt-5 text-sm text-amber-200 hover:text-amber-100">← Quay lại danh sách</button>
          </div>
        ) : (
          <ul className="mt-6 space-y-2">
            {altarActions.map((item) => <li key={item.id}><button type="button" onClick={() => onSelect(item.id)} className="flex w-full items-center justify-between rounded-xl border border-white/5 bg-white/[0.035] px-4 py-3 text-left text-sm transition hover:border-amber-100/20 hover:bg-amber-100/[0.08]"><span>{item.label}</span><span className="text-amber-200/50">›</span></button></li>)}
          </ul>
        )}
        <p className="mt-5 text-xs text-amber-50/40">Nhấn Esc để đóng</p>
      </section>
    </div>
  );
}
````

### `src/components/temple/TempleHUD.tsx`

````tsx
"use client";

export function TempleHUD({ prompt }: { prompt: string | null }) {
  if (!prompt) return null;
  return (
    <div className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 rounded-full border border-amber-200/20 bg-[#17130f]/85 px-5 py-3 text-sm text-amber-50 shadow-xl backdrop-blur">
      <span className="mr-2 rounded border border-amber-100/30 px-2 py-1 font-semibold text-amber-200">E</span>
      {prompt}
    </div>
  );
}
````

### `src/features/temple/actions.ts`

````ts
export const altarActions = [
  { id: "fortune", label: "Rút quẻ năm mới" },
  { id: "guidance", label: "Vị thần của những quyết định" },
  { id: "merit-box", label: "Bỏ thùng công đức" },
  { id: "wooden-fish", label: "Gõ mõ tích công đức" },
  { id: "incense", label: "Thắp nhang" },
] as const;

export type AltarActionId = (typeof altarActions)[number]["id"];
````

### `src/game/controllers/useFollowCamera.ts`

````ts
import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { MathUtils, type Group, type Vector3 } from "three";
import { playerConfig } from "@/game/config/player";
import { hall } from "@/game/config/hall";
import { overlapsCollider } from "@/game/systems/collision";

export function useFollowCamera(player: React.RefObject<Group | null>, enabled = true) {
  const { camera, gl } = useThree();
  const yaw = useRef(0);
  const pitch = useRef(0.32);
  const distance = useRef<number>(playerConfig.cameraDistance);
  const desired = useRef(camera.position.clone());
  const lookTarget = useRef(camera.position.clone());
  const dragging = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const element = gl.domElement;
    const down = (event: PointerEvent) => {
      if (!enabled || event.button !== 2) return;
      dragging.current = true;
      lastPointer.current = { x: event.clientX, y: event.clientY };
      element.setPointerCapture(event.pointerId);
    };
    const move = (event: PointerEvent) => {
      if (!enabled || !dragging.current) return;
      const dx = event.clientX - lastPointer.current.x;
      const dy = event.clientY - lastPointer.current.y;
      yaw.current -= dx * playerConfig.cameraSensitivity;
      pitch.current = MathUtils.clamp(pitch.current + dy * playerConfig.cameraSensitivity, playerConfig.cameraMinPitch, playerConfig.cameraMaxPitch);
      lastPointer.current = { x: event.clientX, y: event.clientY };
    };
    const up = () => { dragging.current = false; };
    const context = (event: Event) => event.preventDefault();
    element.addEventListener("pointerdown", down);
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerup", up);
    element.addEventListener("pointercancel", up);
    element.addEventListener("contextmenu", context);
    return () => {
      dragging.current = false;
      element.removeEventListener("pointerdown", down);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerup", up);
      element.removeEventListener("pointercancel", up);
      element.removeEventListener("contextmenu", context);
    };
  }, [enabled, gl]);

  useEffect(() => {
    const wheel = (event: WheelEvent) => {
      if (!enabled) return;
      distance.current = MathUtils.clamp(distance.current + event.deltaY * 0.008, playerConfig.cameraMinDistance, playerConfig.cameraMaxDistance);
    };
    gl.domElement.addEventListener("wheel", wheel, { passive: true });
    return () => gl.domElement.removeEventListener("wheel", wheel);
  }, [enabled, gl]);

  useFrame((_, delta) => {
    if (!enabled) return;
    const actor = player.current;
    if (!actor) return;
    const dt = Math.min(delta, 0.25);
    const p = actor.position as Vector3;
    lookTarget.current.set(p.x, p.y + playerConfig.cameraLookHeight, p.z);
    const horizontal = Math.cos(pitch.current) * distance.current;
    desired.current.set(
      p.x + Math.sin(yaw.current) * horizontal,
      p.y + playerConfig.cameraLookHeight + Math.sin(pitch.current) * distance.current,
      p.z + Math.cos(yaw.current) * horizontal,
    );
    // Pull the camera forward when its desired position would enter a wall, pillar, or altar.
    const dx = desired.current.x - lookTarget.current.x;
    const dz = desired.current.z - lookTarget.current.z;
    let fraction = 1;
    for (let step = 1; step <= 24; step += 1) {
      const t = step / 24;
      if (hall.colliders.some((collider) => overlapsCollider(lookTarget.current.x + dx * t, lookTarget.current.z + dz * t, 0.2, collider))) {
        fraction = Math.max(0.12, t - 0.06);
        break;
      }
    }
    const safeDesired = desired.current.clone().sub(lookTarget.current).multiplyScalar(fraction).add(lookTarget.current);
    camera.position.lerp(safeDesired, 1 - Math.exp(-7 * dt));
    camera.lookAt(lookTarget.current);
  });

  return yaw;
}
````

### `src/game/controllers/usePlayerControls.ts`

````ts
import { useEffect, useRef } from "react";

const movementKeys = new Set(["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "ShiftLeft", "ShiftRight"]);

export function usePlayerControls(movementEnabled = true, interactionEnabled = true) {
  const keys = useRef(new Set<string>());
  const interactionPress = useRef(0);

  useEffect(() => {
    const pressedKeys = keys.current;
    const onKeyDown = (event: KeyboardEvent) => {
      if (movementKeys.has(event.code) && !movementEnabled) return;
      if (event.code === "KeyE") {
        if (interactionEnabled && !event.repeat) {
          event.preventDefault();
          interactionPress.current += 1;
        }
        return;
      }
      if (!movementKeys.has(event.code)) return;
      event.preventDefault();
      pressedKeys.add(event.code);
    };
    const onKeyUp = (event: KeyboardEvent) => pressedKeys.delete(event.code);
    const clear = () => pressedKeys.clear();
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clear);
    document.addEventListener("visibilitychange", clear);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clear);
      document.removeEventListener("visibilitychange", clear);
      pressedKeys.clear();
    };
  }, [interactionEnabled, movementEnabled]);

  useEffect(() => {
    if (!movementEnabled) keys.current.clear();
  }, [movementEnabled]);

  return { keys, interactionPress };
}
````

### `src/game/systems/collision.ts`

````ts
import type { Collider } from "@/game/types/game";

export function overlapsCollider(x: number, z: number, radius: number, collider: Collider) {
  const halfX = collider.size[0] / 2;
  const halfZ = collider.size[2] / 2;
  const nearestX = Math.max(collider.position[0] - halfX, Math.min(x, collider.position[0] + halfX));
  const nearestZ = Math.max(collider.position[2] - halfZ, Math.min(z, collider.position[2] + halfZ));
  return (x - nearestX) ** 2 + (z - nearestZ) ** 2 < radius ** 2;
}

export function resolveMovement(
  startX: number,
  startZ: number,
  deltaX: number,
  deltaZ: number,
  radius: number,
  colliders: readonly Collider[],
) {
  let x = startX;
  let z = startZ;
  const maxStep = Math.max(Math.abs(deltaX), Math.abs(deltaZ));
  const steps = Math.max(1, Math.ceil(maxStep / 0.1));
  const stepX = deltaX / steps;
  const stepZ = deltaZ / steps;

  for (let i = 0; i < steps; i += 1) {
    const nextX = x + stepX;
    if (!colliders.some((collider) => overlapsCollider(nextX, z, radius, collider))) x = nextX;
    const nextZ = z + stepZ;
    if (!colliders.some((collider) => overlapsCollider(x, nextZ, radius, collider))) z = nextZ;
  }

  return { x, z };
}
````

### `src/game/systems/interaction.ts`

````ts
import type { Interactable } from "@/game/types/game";

export function findInteractable(x: number, y: number, z: number, items: readonly Interactable[]) {
  return items.filter((item) => {
    if (!item.enabled) return false;
    const [cx, cy, cz] = item.zone.center;
    const [sx, sy, sz] = item.zone.size;
    const insideZone = Math.abs(x - cx) <= sx / 2
      && Math.abs(y - cy) <= sy / 2
      && Math.abs(z - cz) <= sz / 2;
    const [px, py, pz] = item.position;
    const inRange = Math.hypot(x - px, y - py, z - pz) <= item.range;
    return insideZone && inRange;
  }).sort((a, b) => {
    const distanceA = Math.hypot(x - a.position[0], y - a.position[1], z - a.position[2]);
    const distanceB = Math.hypot(x - b.position[0], y - b.position[1], z - b.position[2]);
    return distanceA - distanceB;
  })[0] ?? null;
}
````

### `src/game/systems/movement.ts`

````ts
export function calculateMovementDelta(
  forwardInput: number,
  strafeInput: number,
  yaw: number,
  speed: number,
  deltaSeconds: number,
) {
  const inputLength = Math.hypot(forwardInput, strafeInput);
  if (inputLength === 0 || speed <= 0 || deltaSeconds <= 0) return { x: 0, z: 0 };
  const forward = forwardInput / Math.max(1, inputLength);
  const strafe = strafeInput / Math.max(1, inputLength);
  return {
    x: (-Math.sin(yaw) * forward + Math.cos(yaw) * strafe) * speed * deltaSeconds,
    z: (-Math.cos(yaw) * forward - Math.sin(yaw) * strafe) * speed * deltaSeconds,
  };
}
````

### `src/game/systems/seating.ts`

````ts
import { meditationSeatLayout } from "../config/seats.ts";
import type { Collider, Interactable, MeditationSeat } from "../types/game.ts";
import { overlapsCollider } from "./collision.ts";

export function createMeditationSeats(): MeditationSeat[] {
  return meditationSeatLayout.map(({ id, position, rotation, interactionRange }) => ({ id, position, rotation, interactionRange, occupiedBy: null }));
}

export function getAvailableSeatInteractions(seats: readonly MeditationSeat[]): Interactable[] {
  return seats.filter((seat) => seat.occupiedBy === null).map((seat) => ({
    id: seat.id,
    type: "meditation-seat",
    label: "Ngồi thiền",
    position: seat.position,
    zone: { center: seat.position, size: [seat.interactionRange * 2, 2, seat.interactionRange * 2] },
    range: seat.interactionRange,
    enabled: true,
  }));
}

export function claimSeat(seats: MeditationSeat[], seatId: string, playerId: string): MeditationSeat | null {
  const seat = seats.find((candidate) => candidate.id === seatId);
  if (!seat || seat.occupiedBy !== null) return null;
  seat.occupiedBy = playerId;
  return seat;
}

export function releaseSeat(seats: MeditationSeat[], seatId: string, playerId: string): boolean {
  const seat = seats.find((candidate) => candidate.id === seatId);
  if (!seat || seat.occupiedBy !== playerId) return false;
  seat.occupiedBy = null;
  return true;
}

export function findStandingPosition(
  seat: MeditationSeat,
  radius: number,
  colliders: readonly Collider[],
  bounds = { minX: -7.45, maxX: 7.45, minZ: -11.45, maxZ: 11.25 },
) {
  const [x, , z] = seat.position;
  const distance = radius + 0.38;
  const candidates = [
    [x - distance, z], [x + distance, z], [x, z + distance], [x - distance, z - distance],
    [x + distance, z - distance], [x, z - distance], [x - distance, z + distance], [x + distance, z + distance],
  ];
  return candidates.find(([candidateX, candidateZ]) => candidateX >= bounds.minX + radius
    && candidateX <= bounds.maxX - radius
    && candidateZ >= bounds.minZ + radius
    && candidateZ <= bounds.maxZ - radius
    && !colliders.some((collider) => overlapsCollider(candidateX, candidateZ, radius, collider))) ?? null;
}
````

## Dependency và cấu hình biên dịch

### `package.json`

````json
{
  "name": "lotus-verse",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "test:unit": "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test tests/altar-asset.test.mjs tests/altar-props.test.mjs tests/gameplay.test.mjs tests/seating.test.mjs",
    "test:seating": "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test tests/seating.test.mjs tests/gameplay.test.mjs",
    "test:altar-props": "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test tests/altar-props.test.mjs"
  },
  "dependencies": {
    "@react-three/drei": "^10.7.6",
    "@react-three/fiber": "^9.4.0",
    "next": "^16.5.1",
    "react": "^19.1.1",
    "react-dom": "^19.1.1",
    "three": "^0.180.0"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4.1.17",
    "@types/node": "^22.19.1",
    "@types/react": "^19.2.7",
    "@types/react-dom": "^19.2.3",
    "@types/three": "^0.180.0",
    "eslint": "^9.39.1",
    "eslint-config-next": "^15.5.9",
    "tailwindcss": "^4.1.17",
    "typescript": "^5.9.3"
  }
}
````

### `tsconfig.json`

````json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": [
      "dom",
      "dom.iterable",
      "esnext"
    ],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "allowImportingTsExtensions": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "react-jsx",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": [
        "./src/*"
      ]
    }
  },
  "include": [
    "next-env.d.ts",
    ".next/types/**/*.ts",
    ".next/dev/types/**/*.ts",
    "**/*.ts",
    "**/*.tsx"
  ],
  "exclude": [
    "node_modules"
  ]
}
````

### `next.config.ts`

````ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {};

export default nextConfig;
````

### `next-env.d.ts`

````ts
/// <reference types="next" />
/// <reference types="next/image-types/global" />
import "./.next/types/routes.d.ts";
import "./.next/types/root-params.d.ts";

// NOTE: This file should not be edited
// see https://nextjs.org/docs/app/api-reference/config/typescript for more information.
````

### `postcss.config.mjs`

````javascript
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
````

## Kiểm thử mô tả các ràng buộc hiện hành

### `tests/altar-asset.test.mjs`

````javascript
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";

const modelPath = new URL("../public/assets/models/altar/kamakura-great-buddha-statue.glb", import.meta.url);

function readGlb(buffer) {
  assert.equal(buffer.toString("ascii", 0, 4), "glTF");
  assert.equal(buffer.readUInt32LE(4), 2);
  assert.equal(buffer.readUInt32LE(8), buffer.length);

  let offset = 12;
  let json;
  while (offset < buffer.length) {
    const chunkLength = buffer.readUInt32LE(offset);
    const chunkType = buffer.readUInt32LE(offset + 4);
    if (chunkType === 0x4e4f534a) json = JSON.parse(buffer.toString("utf8", offset + 8, offset + 8 + chunkLength));
    offset += chunkLength + 8;
  }

  assert.ok(json, "GLB must contain a glTF JSON chunk");
  return json;
}

test("Kamakura Buddha prototype matches verified GLB metadata and checksum", async () => {
  const buffer = await readFile(modelPath);
  const gltf = readGlb(buffer);
  const mesh = gltf.meshes[0];
  const primitive = mesh.primitives[0];
  const position = gltf.accessors[primitive.attributes.POSITION];
  const indices = gltf.accessors[primitive.indices];
  const imageBytes = gltf.images.reduce((total, image) => total + gltf.bufferViews[image.bufferView].byteLength, 0);
  const source = await readFile(new URL("../src/game/config/altar.ts", import.meta.url), "utf8");
  const size = position.max.map((max, axis) => max - position.min[axis]);
  const scale = Math.min(3.4 / size[1], 3.5 / size[0], 3.1 / size[2]);

  assert.equal(buffer.length, 2_107_028);
  assert.equal(createHash("sha256").update(buffer).digest("hex"), "49e9d7c6a0450593a2db09a8e1ed6fecc079e800f531036d773450218f9e6ab0");
  assert.equal(indices.count / 3, 19_596);
  assert.equal(mesh.primitives.length, 1);
  assert.equal(gltf.materials.length, 1);
  assert.equal(gltf.images.length, 3);
  assert.equal(imageBytes, 1_371_997);
  assert.deepEqual(position.min.map((min, axis) => Number((position.max[axis] - min).toFixed(6))), [1.867745, 1.918123, 1.634725]);
  assert.match(source, /rotationY:\s*0/);
  assert.match(source, /targetHeight:\s*3\.4/);
  assert.ok(Math.abs(size[1] * scale - 3.4) < 1e-6);
  assert.ok(size[0] * scale < 3.5);
  assert.ok(size[2] * scale < 3.1);
});
````

### `tests/altar-props.test.mjs`

````javascript
import test from "node:test";
import assert from "node:assert/strict";
import { altarDisplay } from "../src/game/config/altar.ts";
import { hall } from "../src/game/config/hall.ts";

const ritualProps = altarDisplay.ritualProps;
const items = [
  ritualProps.incenseBurner,
  ritualProps.woodenFish,
  ritualProps.fortuneSticks,
  ritualProps.donationBox,
  ...ritualProps.lotusFlowers,
  ...ritualProps.altarLamps,
];
const tabletopItems = [
  ritualProps.incenseBurner,
  ritualProps.fortuneSticks,
  ...ritualProps.lotusFlowers,
  ...ritualProps.altarLamps,
];

test("ritual props use stable unique IDs and the requested item counts", () => {
  const ids = items.map((item) => item.id);
  assert.equal(items.length, 8);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ritualProps.incenseBurner.incenseCount, 3);
  assert.equal(ritualProps.fortuneSticks.stickCount, 7);
  assert.equal(ritualProps.lotusFlowers.length, 2);
  assert.equal(ritualProps.altarLamps.length, 2);
});

test("tabletop props fit beside the Buddha without overlapping one another", () => {
  const tabletop = altarDisplay.table.tabletop;
  const tabletopMinX = tabletop.position[0] - tabletop.size[0] / 2;
  const tabletopMaxX = tabletop.position[0] + tabletop.size[0] / 2;
  const tabletopMinZ = tabletop.position[2] - tabletop.size[2] / 2;
  const tabletopMaxZ = tabletop.position[2] + tabletop.size[2] / 2;

  for (const item of tabletopItems) {
    const [x, y, z] = item.position;
    const [width, depth] = item.footprint;
    assert.equal(y, tabletop.position[1] + tabletop.size[1] / 2, `${item.id} rests on the tabletop`);
    assert.ok(x - width / 2 >= tabletopMinX && x + width / 2 <= tabletopMaxX, `${item.id} fits tabletop width`);
    assert.ok(z - depth / 2 >= tabletopMinZ && z + depth / 2 <= tabletopMaxZ, `${item.id} fits tabletop depth`);
  }

  const [buddhaX, , buddhaZ] = altarDisplay.buddha.position;
  const [buddhaWidth, buddhaDepth] = altarDisplay.buddha.maxFootprint;
  const buddhaMinX = buddhaX - buddhaWidth / 2;
  const buddhaMaxX = buddhaX + buddhaWidth / 2;
  const buddhaMinZ = buddhaZ - buddhaDepth / 2;
  const buddhaMaxZ = buddhaZ + buddhaDepth / 2;

  for (const item of tabletopItems) {
    const [x, , z] = item.position;
    const [width, depth] = item.footprint;
    const overlapsBuddha = x - width / 2 < buddhaMaxX
      && x + width / 2 > buddhaMinX
      && z - depth / 2 < buddhaMaxZ
      && z + depth / 2 > buddhaMinZ;
    assert.equal(overlapsBuddha, false, `${item.id} clears the Buddha's configured max footprint`);
  }

  for (let first = 0; first < tabletopItems.length; first += 1) {
    for (let second = first + 1; second < tabletopItems.length; second += 1) {
      const a = tabletopItems[first];
      const b = tabletopItems[second];
      const [ax, , az] = a.position;
      const [aw, ad] = a.footprint;
      const [bx, , bz] = b.position;
      const [bw, bd] = b.footprint;
      const overlapX = ax - aw / 2 < bx + bw / 2 && ax + aw / 2 > bx - bw / 2;
      const overlapZ = az - ad / 2 < bz + bd / 2 && az + ad / 2 > bz - bd / 2;
      assert.equal(overlapX && overlapZ, false, `${a.id} does not overlap ${b.id}`);
    }
  }
});

test("floor props stay grounded outside the main aisle, with the donation box to the altar's right", () => {
  const donationBox = ritualProps.donationBox;
  const woodenFish = ritualProps.woodenFish;
  const altarRightEdge = altarDisplay.table.size[0] / 2;
  const aisleHalfWidth = hall.centerAisleWidth / 2;
  const altarFrontEdgeZ = altarDisplay.table.position[2] + altarDisplay.table.size[2] / 2;

  assert.equal(donationBox.position[1], 0);
  assert.ok(donationBox.position[0] - donationBox.footprint[0] / 2 > altarRightEdge);
  assert.ok(donationBox.position[0] > 0, "+X is the viewer's right when facing the altar from the +Z entrance");
  assert.ok(donationBox.position[0] - donationBox.footprint[0] / 2 > aisleHalfWidth);
  assert.ok(donationBox.size[1] >= 0.85, "donation box is full floor-standing size");

  assert.equal(woodenFish.position[1], 0);
  assert.ok(woodenFish.position[2] > altarFrontEdgeZ, "wooden fish stands before the altar toward the entrance");
  assert.ok(woodenFish.position[0] + woodenFish.footprint[0] / 2 < -aisleHalfWidth, "its platform stays outside the central aisle");
  assert.ok(woodenFish.platformHeight > 0);
});
````

### `tests/gameplay.test.mjs`

````javascript
import test from "node:test";
import assert from "node:assert/strict";
import { hall } from "../src/game/config/hall.ts";
import { calculateMovementDelta } from "../src/game/systems/movement.ts";
import { overlapsCollider, resolveMovement } from "../src/game/systems/collision.ts";
import { findInteractable } from "../src/game/systems/interaction.ts";
import { meditationSeatLayout } from "../src/game/config/seats.ts";

const closeTo = (actual, expected, epsilon = 1e-8) => assert.ok(Math.abs(actual - expected) <= epsilon, `${actual} != ${expected}`);

test("movement follows camera yaw, scales by time and keeps diagonal speed normalized", () => {
  const forward = calculateMovementDelta(1, 0, 0, 2, 1);
  closeTo(forward.x, 0);
  closeTo(forward.z, -2);
  const rotated = calculateMovementDelta(1, 0, Math.PI / 2, 2, 1);
  closeTo(rotated.x, -2);
  closeTo(rotated.z, 0);
  const diagonal = calculateMovementDelta(1, 1, 0, 4, 0.5);
  closeTo(Math.hypot(diagonal.x, diagonal.z), 2);
  const walkStep = calculateMovementDelta(1, 0, 0, 2, 1 / 60);
  const runStep = calculateMovementDelta(1, 0, 0, 4, 1 / 60);
  closeTo(Math.hypot(runStep.x, runStep.z) / Math.hypot(walkStep.x, walkStep.z), 2);
});

test("spawn is clear and collision prevents wall tunneling while allowing tangential slide", () => {
  const { x, z } = hall.spawn;
  assert.equal(hall.colliders.some((collider) => overlapsCollider(x, z, 0.3, collider)), false);
  const wall = [{ id: "wall", position: [1, 0, 0], size: [0.4, 4, 8] }];
  const blocked = resolveMovement(0, 0, 8, 0, 0.3, wall);
  assert.ok(blocked.x < 0.71);
  const slide = resolveMovement(0, 0, 3, 2, 0.3, wall);
  assert.ok(slide.x < 0.71);
  assert.ok(slide.z > 1.9);
});

test("former column locations have no column colliders and remain traversable where altar does not block", () => {
  assert.equal(hall.colliders.some((collider) => collider.id.startsWith("column-")), false);
  const formerColumnXs = [-6.8, -2.4, 2.4, 6.8];
  const formerColumnZs = [-8, 0, 8];
  const clearCenters = formerColumnXs.flatMap((x) => formerColumnZs.map((z) => [x, z]))
    .filter(([x, z]) => !hall.colliders.some((collider) => collider.id === "altar" && overlapsCollider(x, z, 0.3, collider)));

  assert.equal(clearCenters.length, 10, "only two old locations overlap the altar collider");
  clearCenters.forEach(([x, z]) => {
    assert.equal(hall.colliders.some((collider) => overlapsCollider(x, z, 0.3, collider)), false);
    const crossed = resolveMovement(x - 0.4, z, 0.8, 0, 0.3, hall.colliders);
    closeTo(crossed.x, x + 0.4);
    closeTo(crossed.z, z);
  });
});

test("expanded altar collider matches its footprint and leaves the approach and meditation seats clear", () => {
  const altar = hall.colliders.find((collider) => collider.id === "altar");
  assert.ok(altar);
  assert.equal(altar.size[0], hall.altar.width);
  assert.equal(altar.size[2], hall.altar.depth);
  assert.equal(hall.altar.depth, 4);
  assert.equal(meditationSeatLayout.length, 20);
  assert.equal(meditationSeatLayout.some((seat) => overlapsCollider(seat.position[0], seat.position[2], 0.55, altar)), false);

  const altarPrompt = {
    id: "main-altar",
    type: "altar",
    label: "Hành lễ tại bàn Tam Bảo",
    position: hall.interactionZone.center,
    zone: hall.interactionZone,
    range: 2.6,
    enabled: true,
  };
  const clearApproachZ = -6.35;
  assert.equal(overlapsCollider(0, clearApproachZ, 0.3, altar), false);
  assert.equal(findInteractable(0, 0, clearApproachZ, [altarPrompt])?.id, "main-altar");
});

test("front wall collider opening and entrance frame share the configured four-meter door", () => {
  const [leftWall, rightWall] = hall.frontWallSegments;
  const leftOpeningEdge = leftWall.position[0] + leftWall.size[0] / 2;
  const rightOpeningEdge = rightWall.position[0] - rightWall.size[0] / 2;
  closeTo(rightOpeningEdge - leftOpeningEdge, hall.doorWidth);
  closeTo(leftWall.position[2], hall.frontWallZ);
  closeTo(rightWall.position[2], hall.frontWallZ);
  closeTo(leftWall.size[2], hall.wallThickness);
  closeTo(rightWall.size[2], hall.wallThickness);

  const [leftJamb, rightJamb] = hall.doorFrameSegments;
  const leftFrameInnerEdge = leftJamb.position[0] + leftJamb.size[0] / 2;
  const rightFrameInnerEdge = rightJamb.position[0] - rightJamb.size[0] / 2;
  closeTo(rightFrameInnerEdge - leftFrameInnerEdge, hall.doorWidth);
  const leftWallFrontZ = leftWall.position[2] + leftWall.size[2] / 2;
  const rightWallFrontZ = rightWall.position[2] + rightWall.size[2] / 2;
  const leftJambBackZ = leftJamb.position[2] - leftJamb.size[2] / 2;
  const rightJambBackZ = rightJamb.position[2] - rightJamb.size[2] / 2;
  closeTo(leftJambBackZ, leftWallFrontZ);
  closeTo(rightJambBackZ, rightWallFrontZ);
  assert.equal(hall.doorFrame.lintelWidth, hall.doorWidth);
  assert.equal(hall.doorFrame.lintelHeight, 0.32);
  assert.equal(leftJamb.position[2], rightJamb.position[2]);
  assert.ok(hall.colliders.includes(leftJamb));
  assert.ok(hall.colliders.includes(rightJamb));
  assert.ok(hall.colliders.includes(leftWall));
  assert.ok(hall.colliders.includes(rightWall));

  assert.equal(overlapsCollider(-2.15, hall.frontWallZ, 0.3, leftWall), true);
  assert.equal(overlapsCollider(2.15, hall.frontWallZ, 0.3, rightWall), true);
  assert.equal(overlapsCollider(-1.8, hall.doorFrame.centerZ, 0.3, leftJamb), true);
  assert.equal(overlapsCollider(1.8, hall.doorFrame.centerZ, 0.3, rightJamb), true);
  assert.equal(overlapsCollider(0, hall.frontWallZ, 0.3, leftWall), false);
  assert.equal(overlapsCollider(0, hall.frontWallZ, 0.3, rightWall), false);

  const leftApproach = resolveMovement(-3, 11, 0.9, 2, 0.3, hall.colliders);
  const rightApproach = resolveMovement(3, 11, -0.9, 2, 0.3, hall.colliders);
  assert.ok(leftApproach.z < hall.frontWallZ);
  assert.ok(rightApproach.z < hall.frontWallZ);
});

test("interaction respects eligibility, range and selects the nearest valid target", () => {
  const target = (id, x, enabled = true) => ({
    id,
    type: "meditation-seat",
    label: id,
    position: [x, 0, 0],
    zone: { center: [x, 0, 0], size: [2, 2, 2] },
    range: 1.1,
    enabled,
  });
  const result = findInteractable(0.2, 0, 0, [target("far", 0.9), target("nearest", 0), target("disabled", 0.1, false)]);
  assert.equal(result?.id, "nearest");
  assert.equal(findInteractable(20, 0, 20, [target("outside", 0)]), null);
});
````

### `tests/seating.test.mjs`

````javascript
import test from "node:test";
import assert from "node:assert/strict";
import { meditationSeatLayout } from "../src/game/config/seats.ts";
import { claimSeat, createMeditationSeats, findStandingPosition, getAvailableSeatInteractions, releaseSeat } from "../src/game/systems/seating.ts";
import { findInteractable } from "../src/game/systems/interaction.ts";

test("creates exactly twenty stable unique seats from the rendered layout", () => {
  const seats = createMeditationSeats();
  assert.equal(seats.length, 20);
  assert.equal(new Set(seats.map((seat) => seat.id)).size, 20);
  assert.deepEqual(seats.map(({ id, position, rotation }) => ({ id, position, rotation })), meditationSeatLayout.map(({ id, position, rotation }) => ({ id, position, rotation })));
  assert.ok(seats.every((seat) => seat.occupiedBy === null));
});

test("claims once and only the owning player can release a seat", () => {
  const seats = createMeditationSeats();
  const seatId = seats[0].id;
  assert.equal(claimSeat(seats, seatId, "player-a")?.occupiedBy, "player-a");
  assert.equal(claimSeat(seats, seatId, "player-b"), null);
  assert.equal(getAvailableSeatInteractions(seats).some((item) => item.id === seatId), false);
  assert.equal(releaseSeat(seats, seatId, "player-b"), false);
  assert.equal(releaseSeat(seats, seatId, "player-a"), true);
  assert.equal(getAvailableSeatInteractions(seats).some((item) => item.id === seatId), true);
});

test("selects the nearest eligible seat and ignores occupied or out-of-range targets", () => {
  const seats = createMeditationSeats();
  const items = getAvailableSeatInteractions(seats);
  const closest = findInteractable(seats[0].position[0], 0, seats[0].position[2], items);
  assert.equal(closest?.id, seats[0].id);
  claimSeat(seats, seats[0].id, "player-a");
  assert.notEqual(findInteractable(seats[0].position[0], 0, seats[0].position[2], getAvailableSeatInteractions(seats))?.id, seats[0].id);
  assert.equal(findInteractable(100, 0, 100, getAvailableSeatInteractions(seats)), null);
});

test("finds a collision-free standing point and fails safely when every exit is blocked", () => {
  const seat = createMeditationSeats()[0];
  const point = findStandingPosition(seat, 0.3, []);
  assert.ok(point);
  assert.ok(Math.hypot(point[0] - seat.position[0], point[1] - seat.position[2]) >= 0.67);

  const blocked = [-1, 0, 1].flatMap((x) => [-1, 0, 1].map((z) => ({
    id: `${x}-${z}`,
    position: [seat.position[0] + x * 0.75, 1, seat.position[2] + z * 0.75],
    size: [0.72, 2, 0.72],
  })));
  assert.equal(findStandingPosition(seat, 0.3, blocked), null);
});
````
