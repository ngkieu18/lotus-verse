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
