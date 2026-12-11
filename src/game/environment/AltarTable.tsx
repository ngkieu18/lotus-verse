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
