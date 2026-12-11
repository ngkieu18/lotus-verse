import * as THREE from 'three';
import type { RitualMaterials } from './ritualMaterials.ts';

export function buildWoodenFishMallet(M: RitualMaterials) {
  const root = new THREE.Group();
  root.name = 'wooden-fish-mallet';
  const malletHandleProfile = [
    new THREE.Vector2(0.0, -0.16),
    new THREE.Vector2(0.013, -0.155),
    new THREE.Vector2(0.016, -0.04),
    new THREE.Vector2(0.017, 0.14),
    new THREE.Vector2(0.023, 0.245),
    new THREE.Vector2(0.020, 0.258),
    new THREE.Vector2(0.0, 0.258),
  ];
  const malletHandle = new THREE.Mesh(new THREE.LatheGeometry(malletHandleProfile, 16), M.turnedJackfruit);
  malletHandle.castShadow = true;
  root.add(malletHandle);

  const collarProfile = [
    new THREE.Vector2(0.0, 0.252),
    new THREE.Vector2(0.028, 0.258),
    new THREE.Vector2(0.031, 0.272),
    new THREE.Vector2(0.026, 0.280),
    new THREE.Vector2(0.0, 0.280),
  ];
  const darkCollar = new THREE.Mesh(new THREE.LatheGeometry(collarProfile, 16), M.darkWoodCollar);
  root.add(darkCollar);

  // Pear-shaped hardwood head.
  const bulbProfile = [
    new THREE.Vector2(0.0, 0.276),
    new THREE.Vector2(0.028, 0.280),
    new THREE.Vector2(0.050, 0.312),
    new THREE.Vector2(0.064, 0.352),
    new THREE.Vector2(0.062, 0.388),
    new THREE.Vector2(0.046, 0.418),
    new THREE.Vector2(0.022, 0.434),
    new THREE.Vector2(0.0, 0.438),
  ];
  const bulbHead = new THREE.Mesh(new THREE.LatheGeometry(bulbProfile, 18), M.turnedJackfruit);
  bulbHead.castShadow = true;
  root.add(bulbHead);

  // Grip pivot is 2 cm from the butt. The head extends along local +Y.
  root.traverse(object => {
    if (object instanceof THREE.Mesh) object.geometry.translate(0, 0.14, 0);
  });
  return root;
}
