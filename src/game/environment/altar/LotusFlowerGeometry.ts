import * as THREE from 'three';
import { createPointedCurvedPetalGeo } from './petals.ts';
import type { RitualMaterials } from './ritualMaterials.ts';

export function buildCeladonLotusVase(M: RitualMaterials) {
  const root = new THREE.Group();
  root.name = 'lotus-flower';

  const standProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.088, 0.0),
    new THREE.Vector2(0.095, 0.014),
    new THREE.Vector2(0.082, 0.030),
    new THREE.Vector2(0.0, 0.030),
  ];
  const woodStand = new THREE.Mesh(new THREE.LatheGeometry(standProfile, 20), M.darkWoodCollar);
  woodStand.castShadow = true;
  woodStand.receiveShadow = true;
  root.add(woodStand);

  const vaseProfile = [
    new THREE.Vector2(0.0, 0.029),
    new THREE.Vector2(0.078, 0.029),
    new THREE.Vector2(0.070, 0.054),
    new THREE.Vector2(0.118, 0.124),
    new THREE.Vector2(0.112, 0.168),
    new THREE.Vector2(0.056, 0.204),
    new THREE.Vector2(0.050, 0.224),
    new THREE.Vector2(0.070, 0.240),
    new THREE.Vector2(0.062, 0.242),
    new THREE.Vector2(0.044, 0.215),
    new THREE.Vector2(0.0, 0.190),
  ];
  const vase = new THREE.Mesh(new THREE.LatheGeometry(vaseProfile, 28), M.celadonGlaze);
  vase.castShadow = true;
  vase.receiveShadow = true;
  root.add(vase);

  const stemPaths = [
    [new THREE.Vector3(0, 0.19, 0), new THREE.Vector3(0.012, 0.28, 0.012), new THREE.Vector3(0.006, 0.355, 0.018)],
    [new THREE.Vector3(0.008, 0.19, 0), new THREE.Vector3(0.068, 0.27, -0.008), new THREE.Vector3(0.108, 0.345, -0.014)],
    [new THREE.Vector3(-0.008, 0.19, -0.008), new THREE.Vector3(-0.048, 0.265, -0.038), new THREE.Vector3(-0.078, 0.33, -0.056)],
    [new THREE.Vector3(-0.010, 0.19, 0.004), new THREE.Vector3(-0.078, 0.252, 0.012), new THREE.Vector3(-0.138, 0.292, 0.022)],
    [new THREE.Vector3(0.008, 0.19, 0.010), new THREE.Vector3(0.064, 0.24, 0.056), new THREE.Vector3(0.105, 0.278, 0.092)],
  ];
  stemPaths.forEach((pts) => {
    const stem = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.0064, 6, false), M.lotusLeaf);
    stem.castShadow = true;
    root.add(stem);
  });

  function createRuffledLotusLeaf(radius: number) {
    const geo = new THREE.CircleGeometry(radius, 44);
    geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const lx = p.getX(i);
      const lz = p.getZ(i);
      const r = Math.hypot(lx, lz);
      const a = Math.atan2(lz, lx);
      const cup = Math.pow(r / radius, 1.45) * 0.024;
      const wave = Math.sin(a * 8) * Math.pow(r / radius, 2.1) * 0.013;
      p.setY(i, cup + wave);
    }
    geo.computeVertexNormals();
    const leafMesh = new THREE.Mesh(geo, M.lotusLeaf);
    leafMesh.castShadow = true;
    return leafMesh;
  }

  const leafLeft = createRuffledLotusLeaf(0.122);
  leafLeft.position.set(-0.138, 0.292, 0.022);
  leafLeft.rotation.set(0.22, 0.15, 0.36);
  root.add(leafLeft);

  const leafRight = createRuffledLotusLeaf(0.094);
  leafRight.position.set(0.105, 0.278, 0.092);
  leafRight.rotation.set(0.34, -0.2, -0.28);
  root.add(leafRight);

  const youngPodGroup = new THREE.Group();
  youngPodGroup.position.set(-0.078, 0.33, -0.056);
  youngPodGroup.rotation.set(-0.18, 0, 0.25);
  const yPod = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.010, 0.036, 20), M.seedPodGreen);
  yPod.position.y = 0.018;
  yPod.castShadow = true;
  youngPodGroup.add(yPod);
  for (let s = 0; s < 7; s++) {
    const a = (s / 7) * Math.PI * 2;
    const r = s === 0 ? 0 : 0.015;
    const bump = new THREE.Mesh(new THREE.SphereGeometry(0.0035, 6, 5), M.stamenGold);
    bump.position.set(Math.cos(a) * r, 0.037, Math.sin(a) * r);
    youngPodGroup.add(bump);
  }
  root.add(youngPodGroup);

  const budGroup = new THREE.Group();
  budGroup.position.set(0.108, 0.345, -0.014);
  budGroup.rotation.set(0.1, 0, -0.24);
  const budPetalGeo = createPointedCurvedPetalGeo(0.039, 0.082, 0.011, -0.24);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const bp = new THREE.Mesh(budPetalGeo, M.pinkLotusPetal);
    bp.position.set(Math.sin(a) * 0.015, 0, Math.cos(a) * 0.015);
    bp.rotation.y = a;
    bp.castShadow = true;
    budGroup.add(bp);
  }
  root.add(budGroup);

  // 24-petal 3-layer Pink-White Blooming Lotus (Total Height = 0.44 m)
  const bloom = new THREE.Group();
  bloom.position.set(0.006, 0.355, 0.018);
  bloom.rotation.x = 0.16;

  const bloomPetalGeo = createPointedCurvedPetalGeo(0.050, 0.092, 0.013, 0.74);
  const bloomLayers = [
    { count: 10, rad: 0.030, tilt: 0.64, scale: 1.04, y: 0.0 },
    { count: 8, rad: 0.022, tilt: 0.38, scale: 0.90, y: 0.009 },
    { count: 6, rad: 0.014, tilt: 0.15, scale: 0.78, y: 0.018 },
  ];
  bloomLayers.forEach((ly, lIdx) => {
    for (let i = 0; i < ly.count; i++) {
      const ang = ((i + lIdx * 0.45) / ly.count) * Math.PI * 2;
      const holder = new THREE.Group();
      holder.position.set(Math.sin(ang) * ly.rad, ly.y, Math.cos(ang) * ly.rad);
      holder.rotation.y = ang;
      const p = new THREE.Mesh(bloomPetalGeo, M.pinkLotusPetal);
      p.scale.setScalar(ly.scale);
      p.rotation.x = ly.tilt;
      p.castShadow = true;
      holder.add(p);
      bloom.add(holder);
    }
  });

  const mainPod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.012, 0.030, 22), M.seedPodGreen);
  mainPod.position.y = 0.030;
  bloom.add(mainPod);

  for (let s = 0; s < 8; s++) {
    const a = (s / 7) * Math.PI * 2;
    const r = s === 0 ? 0 : 0.014;
    const seed = new THREE.Mesh(new THREE.SphereGeometry(0.0036, 6, 5), M.stamenGold);
    seed.position.set(Math.cos(a) * r, 0.046, Math.sin(a) * r);
    bloom.add(seed);
  }

  for (let st = 0; st < 20; st++) {
    const a = (st / 20) * Math.PI * 2;
    const stamen = new THREE.Mesh(new THREE.CylinderGeometry(0.0009, 0.0009, 0.026, 6), M.stamenGold);
    stamen.position.set(Math.sin(a) * 0.020, 0.032, Math.cos(a) * 0.020);
    stamen.rotation.set(Math.cos(a) * 0.36, 0, -Math.sin(a) * 0.36);
    bloom.add(stamen);
  }

  root.add(bloom);
  return root;
}
