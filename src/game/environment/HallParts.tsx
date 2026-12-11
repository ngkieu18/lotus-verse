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
