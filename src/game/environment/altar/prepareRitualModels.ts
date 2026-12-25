import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildCarvedBronzeIncenseBurner } from './IncenseBurnerGeometry.ts';
import { build17FlowerLotusLamp } from './AltarLampGeometry.ts';
import { buildCarvedWoodenFish } from './WoodenFishGeometry.ts';
import { buildCeladonLotusVase } from './LotusFlowerGeometry.ts';
import { buildWoodenFishMallet } from './WoodenFishMalletGeometry.ts';
import type { RitualMaterials } from './ritualMaterials.ts';

export const builders = {
  incenseBurner: buildCarvedBronzeIncenseBurner,
  altarLamp: build17FlowerLotusLamp,
  woodenFish: buildCarvedWoodenFish,
  lotusFlower: buildCeladonLotusVase,
};

type Envelope = { footprint: readonly [number, number]; height: number };

export function prepareModel(root: THREE.Group, envelope?: Envelope) {
  root.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(root, true);
  const size = bounds.getSize(new THREE.Vector3());
  const scale = envelope ? Math.min(envelope.footprint[0] / size.x, envelope.height / size.y, envelope.footprint[1] / size.z) : 1;
  const fit = new THREE.Matrix4().makeScale(scale, scale, scale);
  // Preserve the builder's X/Z pivot (especially the pedestal and separate mallet rest).
  if (envelope) fit.setPosition(0, -bounds.min.y * scale, 0);
  const buckets = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const originals = new Set<THREE.BufferGeometry>();
  root.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return;
    const original: THREE.BufferGeometry = object.geometry;
    originals.add(original);
    const geometry = original.clone();
    const transform = new THREE.Matrix4().multiplyMatrices(fit, object.matrixWorld);
    geometry.applyMatrix4(transform);
    if (!geometry.index) geometry.setIndex(Array.from({ length: geometry.attributes.position.count }, (_, i) => i));
    if (transform.determinant() < 0) {
      const index = geometry.getIndex()!;
      for (let i = 0; i < index.count; i += 3) {
        const first = index.getX(i);
        index.setX(i, index.getX(i + 1));
        index.setX(i + 1, first);
      }
    }
    const batch = buckets.get(object.material);
    if (batch) batch.push(geometry);
    else buckets.set(object.material, [geometry]);
  });
  originals.forEach(g => g.dispose());
  return Array.from(buckets, ([material, parts]) => {
    const geometry = mergeGeometries(parts, false);
    parts.forEach(part => part.dispose());
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    return { geometry, material, fit };
  });
}

export function buildModels(materials: RitualMaterials, props: typeof import('../../config/altar.ts').altarDisplay.ritualProps) {
  return {
    incenseBurner: prepareModel(builders.incenseBurner(materials), props.incenseBurner),
    woodenFish: prepareModel(builders.woodenFish(materials), props.woodenFish),
    woodenFishMallet: prepareModel(buildWoodenFishMallet(materials)),
    altarLamp: prepareModel(builders.altarLamp(materials), props.altarLamps[0]),
    lotusFlower: prepareModel(builders.lotusFlower(materials), props.lotusFlowers[0]),
  };
}
