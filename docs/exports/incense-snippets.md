# LotusVerse — Code xử lý thắp nhang

Bản trích từ source hiện tại. Mỗi khối ghi file nguồn, dòng bắt đầu và chức năng. Các khối trong file dùng chung là đoạn trích, cần đọc trong ngữ cảnh file gốc.

Luồng hiện tại đi từ menu Thắp nhang → yêu cầu giữ vị trí hành lễ → tư thế đứng chắp tay → nhập/chọn lời nguyện → xác nhận → đầu nhang sáng và khói → kết thúc hoặc Esc → tắt hiệu ứng và giải phóng vị trí.

Thắp nhang đang dùng chung vị trí có tên nội bộ `fortuneStation` và khóa lệnh `fortune`. Các tên này xuất hiện ở đoạn giữ chỗ vì source hiện tại tái sử dụng vị trí đó. Lời nguyện giữ trong state của giao diện và mất khi giao diện đóng.

## Mục Thắp nhang trong menu

Nguồn `src/features/temple/actions.ts`, từ dòng 6.

Đăng ký mã thao tác và nhãn được menu Tam Bảo hiển thị.

```ts
  { id: "incense", label: "Thắp nhang" },
```

## State riêng của nghi thức

Nguồn `src/game/core/TempleCanvas.tsx`, từ dòng 65.

incenseLit điều khiển đầu nhang và khói. incenseRequested ghi nhận người chơi đang xin vào vị trí để thắp nhang.

```tsx
  const [incenseLit, setIncenseLit] = useState(false);
  const incenseRequested = useRef(false);
```

## Yêu cầu giữ chỗ khi chọn Thắp nhang

Nguồn `src/game/core/TempleCanvas.tsx`, từ dòng 151.

Đoạn này nằm trong selectAction. Hàm bao ngoài từ chối thao tác mới khi đang có lệnh giữ chỗ chờ xử lý. Lệnh sit dùng bộ giữ chỗ hiện có; tên sit ở đây dẫn đến tư thế đứng hành lễ của vị trí dùng chung.

```tsx
    incenseRequested.current = id === "incense";
    if (id === "incense") {
      ritualSeatCommand.current = { id: ++nextCommandId.current, kind: "sit", ritual: "fortune" };
      return;
    }
```

Trong onSeatedChange của cùng file, sau khi giữ chỗ thành công, cờ incenseRequested chọn selectedAction là incense và mở giao diện. Việc dịch chuyển chỉ xảy ra sau khi claimSeat thành công.

## Thông báo vị trí bận

Nguồn `src/game/core/TempleCanvas.tsx`, từ dòng 178.

Xử lý kết quả giữ chỗ thất bại, xóa cờ yêu cầu và hiển thị thông báo cho người chơi.

```tsx
      if (kind === "sit" && incenseRequested.current) {
        incenseRequested.current = false;
        setStatus("Vị trí hành lễ đang có người sử dụng.");
        return;
      }
```

## Giao diện nhập lời nguyện

Nguồn `src/components/temple/IncensePanel.tsx`, từ dòng 1.

Component hoàn chỉnh. Cho nhập tối đa 300 ký tự hoặc chọn một trong ba lời nguyện mẫu. Chặn xác nhận khi chỉ có khoảng trắng. Khi lit bật, hiển thị lời nguyện đã chọn và nút kết thúc.

```tsx
import { useState } from "react";
export function IncensePanel({ lit, onLight, onClose }: { lit: boolean; onLight: () => void; onClose: () => void }) {
  const [wish, setWish] = useState("");
  return <section role="dialog" aria-labelledby="incense-title" className="absolute left-3 top-16 max-h-[80dvh] w-[min(22rem,calc(100vw-1.5rem))] overflow-auto rounded-xl border border-amber-100/20 bg-[#211b16]/95 p-5 text-amber-50">
    <h2 id="incense-title" className="text-lg">Thắp nhang</h2>
    {lit ? <p role="status" className="my-4 text-sm">Nhang đã được thắp. {wish}</p> : <form onSubmit={event => { event.preventDefault(); if (wish.trim()) onLight(); }}>
      <label htmlFor="incense-wish" className="mt-4 block text-sm">Lời nguyện</label>
      <textarea id="incense-wish" value={wish} onChange={event => setWish(event.target.value)} maxLength={300} required rows={3} className="mt-2 w-full rounded bg-black/25 p-2" />
      <div className="my-3 flex flex-wrap gap-2">{["Cầu bình an", "Cầu sức khỏe", "Nguyện sống thiện lành"].map(text => <button type="button" key={text} onClick={() => setWish(text)} className="rounded border border-amber-100/20 px-2 py-1 text-xs">{text}</button>)}</div>
      <button disabled={!wish.trim()} className="w-full rounded bg-[#9b4b35] p-2 disabled:opacity-40">Xác nhận thắp nhang</button>
    </form>}
    <button type="button" onClick={onClose} className="mt-4 text-sm text-amber-200">Kết thúc nghi thức</button>
  </section>;
}
```

## Nối giao diện với xác nhận thắp

Nguồn `src/game/core/TempleCanvas.tsx`, từ dòng 261.

Nhánh JSX chỉ hiển thị khi menu đang mở, đúng thao tác incense và đã chiếm vị trí hành lễ. onLight bật nhang nếu đang không có lệnh chuyển vị trí chờ xử lý. onClose gọi luồng kết thúc chung.

```tsx
      {menuOpen && selectedAction === "incense" && seatedSeatId === fortuneStation.id ? (
        <IncensePanel lit={incenseLit} onLight={() => { if (!ritualSeatCommand.current) setIncenseLit(true); }} onClose={closeMenu} />
```

## Context trạng thái cháy

Nguồn `src/features/temple/incense/IncenseContext.ts`, từ dòng 1.

Context mặc định false; truyền trạng thái thắp từ TempleCanvas đến vật phẩm trong Canvas.

```ts
import { createContext } from "react";
export const IncenseContext = createContext(false);
```

TempleCanvas đặt `<IncenseContext.Provider value={incenseLit}>` bên ngoài WebGLErrorBoundary và Canvas, rồi đóng Provider sau Canvas.

## Tắt hiệu ứng khi rời nghi thức

Nguồn `src/game/core/TempleCanvas.tsx`, từ dòng 196.

Hai dòng trong leaveRitual tắt khói, đầu nhang và xóa cờ yêu cầu. Phần giữ chỗ chung sau đó gửi lệnh stand tới vị trí đã chiếm.

```tsx
    setIncenseLit(false);
    incenseRequested.current = false;
```

## Đóng bằng phím Esc

Nguồn `src/game/core/TempleCanvas.tsx`, từ dòng 211.

Esc gọi closeMenu, đi qua leaveRitual giống nút Kết thúc nghi thức. Listener được gỡ khi effect dọn dẹp.

```tsx
  const closeMenu = useCallback(() => leaveRitual("closed"), [leaveRitual]);
```

## Listener Esc

Nguồn `src/game/core/TempleCanvas.tsx`, từ dòng 214.

Chỉ xử lý khi menu đang mở.

```tsx
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code === "Escape" && menuOpen) closeMenu();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeMenu, menuOpen]);
```

## Claim và release vị trí dùng chung

Nguồn `src/game/systems/seating.ts`, từ dòng 21.

claimSeat từ chối khi chỗ đã có người hoặc cùng người chơi đã giữ một chỗ khác. releaseSeat chỉ giải phóng khi đúng chủ sở hữu. Đây là phần giữ chỗ mà thắp nhang gọi qua Player.

```ts
export function claimSeat(seats: MeditationSeat[], seatId: string, playerId: string): MeditationSeat | null {
  const seat = seats.find((candidate) => candidate.id === seatId);
  if (!seat || seat.occupiedBy !== null || seats.some(candidate => candidate.occupiedBy === playerId)) return null;
  seat.occupiedBy = playerId;
  return seat;
}

export function releaseSeat(seats: MeditationSeat[], seatId: string, playerId: string): boolean {
  const seat = seats.find((candidate) => candidate.id === seatId);
  if (!seat || seat.occupiedBy !== playerId) return false;
  seat.occupiedBy = null;
  return true;
}
```

## Đưa nhân vật vào tư thế hành lễ

Nguồn `src/game/entities/Player.tsx`, từ dòng 63.

Đoạn enter dùng claimSeat trước khi cập nhật vị trí và hướng. Vị trí dùng chung có ritual là fortune nên chọn trạng thái ritual-standing, hiển thị tay chắp.

```tsx
    const enter = (seatId: string) => {
      if (seatedId.current) return false;
      const seat = claimSeat(layout, seatId, playerId);
      if (!seat) return false;
      group.position.set(...seat.position);
      group.rotation.y = seat.rotation;
      facing.current = seat.rotation;
      seatedId.current = seat.id;
      state.current = seat.ritual === "fortune" ? "ritual-standing" : "sitting";
      onSeatedChange(seat.id);
      return true;
    };
```

## Giải phóng vị trí và khôi phục trạng thái

Nguồn `src/game/entities/Player.tsx`, từ dòng 76.

Đoạn stand kiểm tra quyền sở hữu. Với vị trí đứng hành lễ đang dùng cho thắp nhang, người chơi giữ nguyên tọa độ sàn đã chiếm, giải phóng chỗ và trở về idle. Nhánh findStandingPosition là đường thoát chung của bộ giữ chỗ.

```tsx
    const stand = () => {
      const seat = layout.find(candidate => candidate.id === seatedId.current && candidate.occupiedBy === playerId);
      if (!seat) return false;
      // The fortune station already uses a standing pose on clear floor.
      const position = seat.ritual === "fortune" ? [seat.position[0], seat.position[2]]
        : findStandingPosition(seat, playerConfig.radius, hall.colliders);
      if (!position || !releaseSeat(layout, seat.id, playerId)) return false;
      group.position.set(position[0], 0, position[1]);
      seatedId.current = null;
      state.current = "idle";
      onSeatedChange(null);
      return true;
    };
```

## Dọn occupancy khi scene unmount

Nguồn `src/game/entities/Player.tsx`, từ dòng 54.

Giải phóng vị trí đang giữ của local-player khi Player unmount.

```tsx
  useEffect(() => () => {
    const seat = seats.current?.find(candidate => candidate.id === seatedId.current);
    if (seat) releaseSeat(seats.current ?? [], seat.id, playerId);
  }, []);
```

Vị trí hành lễ được lấy từ `src/game/config/altar.ts` qua fortuneStation và đăng ký trong `src/game/config/seats.ts`. Tọa độ hiện tại là (-2.35, 0, -6.29), hướng 0 radian. Player khóa di chuyển khi đã giữ chỗ và dùng bộ camera hiện có.

## Gắn lư hương vào bàn Tam Bảo

Nguồn `src/game/environment/Altar.tsx`, từ dòng 20.

Altar đặt component lư hương trong RitualModelProvider.

```tsx
          <IncenseBurner />
```

## Component lư hương

Nguồn `src/game/environment/altar/IncenseBurner.tsx`, từ dòng 1.

Render mô hình lư hương hiện có. Khi lit bật, mount IncenseSmoke. Khi lit tắt, unmount khói.

```tsx
import { altarDisplay } from '@/game/config/altar';
import { RitualModel } from './RitualModels';

import { useContext } from 'react';
import { IncenseContext } from '@/features/temple/incense/IncenseContext';
import { IncenseSmoke } from './IncenseSmoke';

export function IncenseBurner() {
  const lit = useContext(IncenseContext);
  return <><RitualModel model="incenseBurner" config={altarDisplay.ritualProps.incenseBurner} />{lit && <IncenseSmoke />}</>;
}
```

## Cấu hình vị trí và kích thước lư hương

Nguồn `src/game/config/altar.ts`, từ dòng 25.

Đoạn thuộc altarDisplay.ritualProps. altarX bằng 0, altarZ bằng -8.7; vị trí lư hương là (0, 1.28, -7.03).

```ts
    incenseBurner: {
      id: "incense-burner",
      position: [altarX, 1.28, altarZ + 1.67] as const,
      rotation: [0, 0, 0] as const,
      footprint: [0.46, 0.46] as const,
      height: 0.72,
      incenseCount: 3,
    },
```

## Hiệu ứng khói

Nguồn `src/game/environment/altar/IncenseSmoke.tsx`, từ dòng 1.

Component hoàn chỉnh. Cập nhật 36 instance bằng useFrame, dùng chung geometry và material. Khói bay lên và lệch nhẹ theo sin/cos. useFrame dừng khi unmount; geometry/material khai báo bằng JSX được React Three Fiber quản lý vòng đời. Luồng khói hiện xuất phát quanh tâm lư hương với độ cao cục bộ 0.71, chưa tách riêng ba luồng tại ba đầu nhang.

```tsx
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { InstancedMesh, Object3D } from "three";
import { altarDisplay } from "@/game/config/altar";

export function IncenseSmoke() {
  const mesh = useRef<InstancedMesh>(null);
  const transform = useMemo(() => new Object3D(), []);
  const elapsed = useRef(0);
  useFrame((_, delta) => {
    elapsed.current += Math.min(delta, 0.05);
    if (!mesh.current) return;
    for (let i = 0; i < 36; i++) {
      const age = (elapsed.current * 0.16 + i / 36) % 1;
      const size = 0.008 + age * 0.025;
      transform.position.set(Math.sin(age * 8 + elapsed.current * 0.5) * age * 0.07, 0.71 + age * 0.8, Math.cos(age * 7 + elapsed.current * 0.3) * age * 0.035);
      transform.scale.setScalar(size * Math.sin(Math.PI * age));
      transform.updateMatrix();
      mesh.current.setMatrixAt(i, transform.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return <group position={altarDisplay.ritualProps.incenseBurner.position}>
    <instancedMesh ref={mesh} args={[undefined, undefined, 36]} frustumCulled={false}>
      <sphereGeometry args={[1, 6, 4]} />
      <meshBasicMaterial color="#cfc8bd" transparent opacity={0.09} depthWrite={false} />
    </instancedMesh>
  </group>;
}
```

## Điều khiển màu và độ sáng đầu nhang

Nguồn `src/game/environment/altar/RitualModels.tsx`, từ dòng 49.

Effect bên trong RitualModel tìm đúng material incense-ember, đặt emissiveIntensity bằng 1.5 khi cháy và 0 khi tắt; màu đổi giữa cam và nâu tro.

```tsx
  const lit = useContext(IncenseContext);
  useEffect(() => {
    if (model !== 'incenseBurner' || !models) return;
    for (const { material } of models.incenseBurner) {
      if (material.name === 'incense-ember' && material instanceof MeshStandardMaterial) {
        material.emissiveIntensity = lit ? 1.5 : 0;
        material.color.set(lit ? '#ff551a' : '#594b41');
      }
    }
  }, [lit, model, models]);
```

## Dọn tài nguyên mô hình

Nguồn `src/game/environment/altar/RitualModels.tsx`, từ dòng 32.

Provider sở hữu các geometry, material và texture đã thu thập của mô hình; hàm này giải phóng chúng khi provider unmount.

```tsx
      dispose = () => {
        geometries.forEach(geometry => geometry.dispose());
        owned.forEach(material => material.dispose());
        textures.forEach(texture => texture.dispose());
      };
    });
    return () => {
      active = false;
      dispose?.();
    };
  }, []);
```

## Hình học lư hương và ba cây nhang

Nguồn `src/game/environment/altar/IncenseBurnerGeometry.ts`, từ dòng 1.

Toàn bộ file này chỉ dựng lư hương và nhang. Gồm thân đồng, hoa văn, tay cầm, chân, lớp tro và ba cây nhang. Material incense-ember được đặt tên để effect phía trên điều khiển. Dependency trực tiếp là Three.js và kiểu RitualMaterials.

```ts
import * as THREE from 'three';
import type { RitualMaterials } from './ritualMaterials.ts';

export function buildCarvedBronzeIncenseBurner(M: RitualMaterials) {
  const root = new THREE.Group();
  root.name = 'incense-burner';

  const bellyProfile = [
    new THREE.Vector2(0.0, 0.098),
    new THREE.Vector2(0.072, 0.102),
    new THREE.Vector2(0.126, 0.122),
    new THREE.Vector2(0.158, 0.154),
    new THREE.Vector2(0.172, 0.194),
    new THREE.Vector2(0.169, 0.228),
    new THREE.Vector2(0.153, 0.262),
    new THREE.Vector2(0.132, 0.290),
    new THREE.Vector2(0.132, 0.330),
    new THREE.Vector2(0.144, 0.338),
    new THREE.Vector2(0.144, 0.352),
    new THREE.Vector2(0.125, 0.352),
    new THREE.Vector2(0.120, 0.302),
    new THREE.Vector2(0.0, 0.302),
  ];
  const cauldron = new THREE.Mesh(new THREE.LatheGeometry(bellyProfile, 32), M.castBronze);
  cauldron.castShadow = true;
  cauldron.receiveShadow = true;
  root.add(cauldron);

  const lowerBelt = new THREE.Mesh(new THREE.TorusGeometry(0.156, 0.0036, 6, 35), M.reliefBronze);
  lowerBelt.rotation.x = Math.PI / 2;
  lowerBelt.position.y = 0.152;
  root.add(lowerBelt);

  [0.292, 0.330].forEach((ny) => {
    const neckRing = new THREE.Mesh(new THREE.TorusGeometry(0.1335, 0.0034, 6, 35), M.reliefBronze);
    neckRing.rotation.x = Math.PI / 2;
    neckRing.position.y = ny;
    root.add(neckRing);
  });

  // 18 Raised 3D T-Fretwork (Hồi văn chữ T) panels around neck
  const neckRadius = 0.1345;
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const seg = new THREE.Group();
    seg.position.set(Math.sin(a) * neckRadius, 0.311, Math.cos(a) * neckRadius);
    seg.rotation.y = a;

    const bars = [
      { w: 0.033, h: 0.004, x: 0, y: 0.0105 },
      { w: 0.004, h: 0.021, x: -0.0145, y: 0.0 },
      { w: 0.022, h: 0.004, x: -0.0055, y: -0.0105 },
      { w: 0.004, h: 0.012, x: 0.0145, y: -0.0042 },
      { w: 0.016, h: 0.004, x: 0.0055, y: 0.001 },
    ];
    bars.forEach((b) => {
      const barMesh = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, 0.005), M.reliefBronze);
      barMesh.position.set(b.x, b.y, 0);
      seg.add(barMesh);
    });
    root.add(seg);
  }

  function bellyRadiusAt(y: number) {
    const dy = (y - 0.202) / 0.086;
    return 0.1725 - dy * dy * 0.026;
  }

  function makeBellyCurveMesh(localPts: number[][], centerAngle: number, tubeRad = 0.0042) {
    const worldPts = localPts.map(([uAngle, y, lift = 0.002]) => {
      const r = bellyRadiusAt(y) + lift;
      const theta = centerAngle + uAngle;
      return new THREE.Vector3(Math.sin(theta) * r, y, Math.cos(theta) * r);
    });
    const curve = new THREE.CatmullRomCurve3(worldPts);
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, tubeRad, 5, false), M.reliefBronze);
    mesh.castShadow = true;
    return mesh;
  }

  // 3 Symmetrical Raised Cloud-Scroll & Floral Relief Clusters on Belly
  for (let m = 0; m < 3; m++) {
    const cAng = (m / 3) * Math.PI * 2;
    const rMid = bellyRadiusAt(0.21) + 0.003;
    const crestGroup = new THREE.Group();
    crestGroup.position.set(Math.sin(cAng) * rMid, 0.21, Math.cos(cAng) * rMid);
    crestGroup.rotation.y = cAng;

    const topGem = new THREE.Mesh(new THREE.SphereGeometry(0.0105, 7, 6), M.reliefBronze);
    topGem.scale.set(1.2, 1.3, 0.55);
    topGem.position.set(0, 0.043, 0);
    crestGroup.add(topGem);

    [
      [-0.014, 0.030], [0.014, 0.030],
      [-0.019, 0.011], [0.0, 0.015], [0.019, 0.011],
      [-0.013, -0.008], [0.013, -0.008],
    ].forEach(([cx, cy]) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.008, 0.003, 5, 10, Math.PI * 1.65), M.reliefBronze);
      ring.position.set(cx, cy, 0.001);
      ring.rotation.z = cx < 0 ? 0.5 : -0.5;
      crestGroup.add(ring);
    });

    const basePed = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.014, 0.015, 12), M.reliefBronze);
    basePed.scale.set(1.2, 1, 0.45);
    basePed.position.set(0, -0.026, -0.002);
    crestGroup.add(basePed);
    root.add(crestGroup);

    [-1, 1].forEach((side) => {
      root.add(makeBellyCurveMesh([
        [side * 0.06, 0.238, 0.003],
        [side * 0.16, 0.246, 0.0035],
        [side * 0.26, 0.210, 0.0035],
        [side * 0.35, 0.200, 0.0035],
        [side * 0.39, 0.218, 0.003],
      ], cAng, 0.0044));

      root.add(makeBellyCurveMesh([
        [side * 0.25, 0.210, 0.003],
        [side * 0.23, 0.184, 0.003],
        [side * 0.26, 0.164, 0.0025],
        [side * 0.24, 0.152, 0.002],
      ], cAng, 0.0036));
    });
  }

  // Lower Lotus-Cloud Border
  for (let lc = 0; lc < 6; lc++) {
    const la = (lc / 6) * Math.PI * 2 + Math.PI / 6;
    root.add(makeBellyCurveMesh([
      [-0.12, 0.134, 0.002],
      [-0.06, 0.122, 0.0025],
      [0.0, 0.131, 0.003],
      [0.06, 0.122, 0.0025],
      [0.12, 0.134, 0.002],
    ], la, 0.0034));
  }

  // 2 Outward-Flaring S-Curved Flat Handles (Span kept within 0.46m footprint!)
  function createSHandleSide() {
    const handleGroup = new THREE.Group();
    const outerPts = [
      [0.0, 0.0],
      [0.026, 0.024],
      [0.039, 0.066],
      [0.046, 0.118],
      [0.068, 0.160],
      [0.095, 0.176], // Fits 0.132 + 0.095 = 0.227m half-width -> 0.454m <= 0.46m footprint!
      [0.080, 0.198],
      [0.048, 0.190],
      [0.024, 0.156],
      [0.016, 0.104],
      [0.008, 0.055],
      [-0.010, 0.026],
    ];

    const hShape = new THREE.Shape();
    hShape.moveTo(outerPts[0][0], outerPts[0][1]);
    hShape.splineThru(outerPts.slice(1, 7).map(([x, y]) => new THREE.Vector2(x, y)));
    hShape.lineTo(outerPts[7][0], outerPts[7][1]);
    hShape.splineThru(outerPts.slice(8).map(([x, y]) => new THREE.Vector2(x, y)));
    hShape.closePath();

    const handleThickness = 0.032;
    const hGeo = new THREE.ExtrudeGeometry(hShape, {
      depth: handleThickness,
      bevelEnabled: true,
      bevelSegments: 2,
      curveSegments: 7,
      steps: 1,
      bevelSize: 0.003,
      bevelThickness: 0.003,
    });
    hGeo.translate(0, 0, -handleThickness / 2);

    const mainEar = new THREE.Mesh(hGeo, M.castBronze);
    mainEar.castShadow = true;
    handleGroup.add(mainEar);

    // Square meander/seal fretwork (chữ triện vuông) on both left & right faces
    const centerlinePts = [
      new THREE.Vector2(0.013, 0.034),
      new THREE.Vector2(0.026, 0.070),
      new THREE.Vector2(0.031, 0.108),
      new THREE.Vector2(0.044, 0.146),
      new THREE.Vector2(0.066, 0.174),
    ];

    centerlinePts.forEach((pt, idx) => {
      const next = centerlinePts[Math.min(centerlinePts.length - 1, idx + 1)];
      const prev = centerlinePts[Math.max(0, idx - 1)];
      const tangentAngle = Math.atan2(next.y - prev.y, next.x - prev.x);

      [-1, 1].forEach((zSide) => {
        const zFace = zSide * (handleThickness / 2 + 0.0032);
        const fretUnit = new THREE.Group();
        fretUnit.position.set(pt.x, pt.y, zFace);
        fretUnit.rotation.z = tangentAngle;

        [
          { w: 0.021, h: 0.003, x: 0, y: 0.007 },
          { w: 0.003, h: 0.014, x: -0.009, y: 0 },
          { w: 0.019, h: 0.003, x: -0.001, y: -0.007 },
          { w: 0.003, h: 0.0095, x: 0.0085, y: -0.002 },
          { w: 0.010, h: 0.003, x: 0.003, y: 0.002 },
        ].forEach((sb) => {
          const bm = new THREE.Mesh(new THREE.BoxGeometry(sb.w, sb.h, 0.0035), M.reliefBronze);
          bm.position.set(sb.x, sb.y, 0);
          fretUnit.add(bm);
        });
        handleGroup.add(fretUnit);
      });
    });

    return handleGroup;
  }

  [-1, 1].forEach((side) => {
    const ear = createSHandleSide();
    ear.position.set(side * 0.132, 0.21, 0);
    if (side === -1) ear.scale.x = -1;
    root.add(ear);
  });

  // 3 Sculpted Nghê / Guardian Lion-Head Cabriole Legs
  function createSculptedNgheLeg() {
    const legGroup = new THREE.Group();
    const legCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.142, -0.030),
      new THREE.Vector3(0, 0.102, 0.002),
      new THREE.Vector3(0, 0.050, -0.004),
      new THREE.Vector3(0, 0.018, -0.004),
    ]);
    const legColumn = new THREE.Mesh(new THREE.TubeGeometry(legCurve, 11, 0.027, 11, false), M.castBronze);
    legColumn.castShadow = true;
    legGroup.add(legColumn);

    const footPad = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.030, 0.02, 24), M.castBronze);
    footPad.position.set(0, 0.01, -0.004);
    footPad.castShadow = true;
    const ankleRing = new THREE.Mesh(new THREE.TorusGeometry(0.0295, 0.0042, 6, 13), M.reliefBronze);
    ankleRing.rotation.x = Math.PI / 2;
    ankleRing.position.set(0, 0.021, -0.004);
    legGroup.add(footPad, ankleRing);

    const head = new THREE.Group();
    head.position.set(0, 0.098, 0.012);
    head.rotation.x = 0.18;

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), M.castBronze);
    skull.scale.set(1.12, 0.92, 0.95);
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.024, 11, 8), M.reliefBronze);
    snout.scale.set(1.18, 0.65, 0.9);
    snout.position.set(0, -0.008, 0.021);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.011, 7, 6), M.reliefBronze);
    nose.scale.set(1.35, 0.75, 0.85);
    nose.position.set(0, 0.003, 0.040);
    const jaw = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.0045, 5, 10, Math.PI), M.reliefBronze);
    jaw.rotation.x = Math.PI / 2 + 0.25;
    jaw.position.set(0, -0.019, 0.015);
    head.add(skull, snout, nose, jaw);

    [-1, 1].forEach((s) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.008, 7, 6), M.reliefBronze);
      eye.position.set(s * 0.016, 0.010, 0.026);
      const browCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(s * 0.003, 0.017, 0.032),
        new THREE.Vector3(s * 0.017, 0.023, 0.027),
        new THREE.Vector3(s * 0.030, 0.015, 0.015),
      ]);
      const brow = new THREE.Mesh(new THREE.TubeGeometry(browCurve, 8, 0.0042, 5, false), M.reliefBronze);
      for (let c = 0; c < 3; c++) {
        const curl = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 5), M.reliefBronze);
        curl.position.set(s * (0.030 + c * 0.002), 0.008 - c * 0.011, 0.004 - c * 0.004);
        head.add(curl);
      }
      head.add(eye, brow);
    });

    legGroup.add(head);
    return legGroup;
  }

  [Math.PI / 3, -Math.PI / 3, Math.PI].forEach((ang) => {
    const leg = createSculptedNgheLeg();
    const rLeg = 0.124;
    leg.position.set(Math.sin(ang) * rLeg, 0, Math.cos(ang) * rLeg);
    leg.rotation.y = ang;
    root.add(leg);
  });

  // Grey Ash Bed + 3 Burning Incense Sticks (Total Height = 0.72 m)
  const ashBed = new THREE.Mesh(new THREE.SphereGeometry(0.122, 19, 10), M.ash);
  ashBed.scale.set(1, 0.22, 1);
  ashBed.position.y = 0.314;
  ashBed.receiveShadow = true;
  root.add(ashBed);

  const crimsonStemMat = new THREE.MeshStandardMaterial({ color: '#a62019', roughness: 0.55 });
  const incenseCoatMat = new THREE.MeshStandardMaterial({ color: '#9c7a54', roughness: 0.88 });
  const emberMat = new THREE.MeshStandardMaterial({ color: '#ff551a', emissive: '#ff3800', emissiveIntensity: 0 });

  emberMat.name = 'incense-ember';

  const sticks = [
    { x: -0.036, z: -0.012, rx: 0.035, rz: 0.065 },
    { x: 0.0, z: 0.015, rx: 0.045, rz: 0.0 },
    { x: 0.036, z: -0.012, rx: 0.035, rz: -0.065 },
  ];

  sticks.forEach((cfg) => {
    const st = new THREE.Group();
    st.position.set(cfg.x, 0.318, cfg.z);
    st.rotation.set(cfg.rx, 0, cfg.rz);

    const redFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0026, 0.11, 10), crimsonStemMat);
    redFoot.position.y = 0.055;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.0042, 0.282, 12), incenseCoatMat);
    body.position.y = 0.251;
    body.castShadow = true;
    const ember = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 6, 6), emberMat);
    ember.position.y = 0.394;
    const tipAsh = new THREE.Mesh(new THREE.CylinderGeometry(0.0036, 0.004, 0.008, 10), M.ash);
    tipAsh.position.y = 0.398; // 0.318 + 0.402 = 0.720 m exact total height!

    st.add(redFoot, body, ember, tipAsh);
    root.add(st);


  });

  return root;
}
```

## Dependency của phần hiển thị

- React cung cấp state, context và vòng đời component.
- React Three Fiber cung cấp Canvas, useFrame và quản lý tài nguyên JSX.
- Three.js cung cấp hình học, vật liệu và instancing.
- `prepareRitualModels.ts` dùng prepareModel để chuẩn hóa kích thước và gộp geometry theo material. buildModels đăng ký riêng trường incenseBurner bằng buildCarvedBronzeIncenseBurner và cấu hình lư hương.
- `ritualMaterials.ts` cung cấp castBronze, reliefBronze và ash cho lư hương. Các vật liệu thân nhang và đầu nhang được tạo trực tiếp trong IncenseBurnerGeometry.ts.

Nghi thức hiện chưa có nguồn âm thanh riêng. Nhang và lời nguyện tồn tại trong phiên nghi thức; đóng giao diện sẽ tắt hiệu ứng và bỏ lời nguyện.
