import * as THREE from 'three';
import { createMerged22PetalBlossomGeo, createPointedCurvedPetalGeo } from './petals.ts';
import type { RitualMaterials } from './ritualMaterials.ts';

export function build17FlowerLotusLamp(M: RitualMaterials) {
  const root = new THREE.Group();
  root.name = 'altar-lamp';

  const baseProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.132, 0.0),
    new THREE.Vector2(0.138, 0.016),
    new THREE.Vector2(0.122, 0.036),
    new THREE.Vector2(0.104, 0.058),
    new THREE.Vector2(0.094, 0.070),
    new THREE.Vector2(0.0, 0.070),
  ];
  const darkBase = new THREE.Mesh(new THREE.LatheGeometry(baseProfile, 24), M.lampDarkBronze);
  darkBase.castShadow = true;
  darkBase.receiveShadow = true;
  root.add(darkBase);

  // 14 Inverted Dark Bronze Lotus Petals around base
  const basePetalGeo = createPointedCurvedPetalGeo(0.048, 0.062, 0.010, 1.15);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const bp = new THREE.Mesh(basePetalGeo, M.lampDarkBronze);
    bp.position.set(Math.sin(a) * 0.098, 0.054, Math.cos(a) * 0.098);
    bp.rotation.set(1.18, a, 0);
    bp.castShadow = true;
    root.add(bp);
  }

  const lowerFretCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.090, 0.096, 0.016, 36), M.lampDarkBronze);
  lowerFretCollar.position.y = 0.074;
  root.add(lowerFretCollar);

  // Internally Lit Glowing Golden-Amber Glass Drum (Y = 0.082m to 0.195m) + 4 Relief Medallions
  const pillarProfile = [
    new THREE.Vector2(0.086, 0.082),
    new THREE.Vector2(0.083, 0.115),
    new THREE.Vector2(0.078, 0.165),
    new THREE.Vector2(0.074, 0.195),
  ];
  const amberPillar = new THREE.Mesh(new THREE.LatheGeometry(pillarProfile, 24), M.lampAmberPillar);
  root.add(amberPillar);

  const bulbCoreMat = new THREE.MeshBasicMaterial({ color: M.lampLotusPetal.emissive });
  const innerPillarCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.054, 0.060, 0.10, 24),
    bulbCoreMat
  );
  innerPillarCore.position.y = 0.138;
  root.add(innerPillarCore);

  for (let m = 0; m < 4; m++) {
    const ma = (m / 4) * Math.PI * 2;
    const medGroup = new THREE.Group();
    medGroup.position.set(Math.sin(ma) * 0.081, 0.138, Math.cos(ma) * 0.081);
    medGroup.rotation.y = ma;
    const medDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, 0.007, 24), M.lampAmberPillar);
    medDisc.rotation.x = Math.PI / 2;
    const medRing = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.0035, 5, 13), M.lampAmberPillar);
    const medCenter = new THREE.Mesh(new THREE.SphereGeometry(0.011, 7, 6), M.lampAmberPillar);
    medCenter.scale.set(1, 1, 0.45);
    medGroup.add(medDisc, medRing, medCenter);
    root.add(medGroup);
  }

  const upperCollarProfile = [
    new THREE.Vector2(0.0, 0.194),
    new THREE.Vector2(0.082, 0.194),
    new THREE.Vector2(0.086, 0.208),
    new THREE.Vector2(0.072, 0.222),
    new THREE.Vector2(0.102, 0.242),
    new THREE.Vector2(0.090, 0.250),
    new THREE.Vector2(0.044, 0.252),
    new THREE.Vector2(0.0, 0.252),
  ];
  const upperBowl = new THREE.Mesh(new THREE.LatheGeometry(upperCollarProfile, 20), M.lampDarkBronze);
  upperBowl.castShadow = true;
  root.add(upperBowl);

  // Central Tiered Bronze Column rising to Y = 0.675m (top flower reaches 0.76m)
  const columnProfile = [
    new THREE.Vector2(0.0, 0.248),
    new THREE.Vector2(0.038, 0.252),
    new THREE.Vector2(0.045, 0.290),
    new THREE.Vector2(0.030, 0.325),
    new THREE.Vector2(0.028, 0.405),
    new THREE.Vector2(0.042, 0.438),
    new THREE.Vector2(0.026, 0.472),
    new THREE.Vector2(0.024, 0.552),
    new THREE.Vector2(0.036, 0.582),
    new THREE.Vector2(0.021, 0.612),
    new THREE.Vector2(0.019, 0.675),
    new THREE.Vector2(0.0, 0.675),
  ];
  const centralColumn = new THREE.Mesh(new THREE.LatheGeometry(columnProfile, 18), M.lampGoldenArm);
  centralColumn.castShadow = true;
  root.add(centralColumn);

  const sharedMergedLampFlowerGeo = createMerged22PetalBlossomGeo();
  const calyxCupGeo = new THREE.CylinderGeometry(0.029, 0.011, 0.036, 20);
  const bulbCoreGeo = new THREE.SphereGeometry(0.017, 7, 6);

  function createGoldenLotusHead() {
    const head = new THREE.Group();
    const cup = new THREE.Mesh(calyxCupGeo, M.lampGoldenArm);
    cup.position.y = 0.018;
    cup.castShadow = true;
    const blossom = new THREE.Mesh(sharedMergedLampFlowerGeo, M.lampLotusPetal);
    blossom.position.y = 0.032;
    const brightCore = new THREE.Mesh(bulbCoreGeo, bulbCoreMat);
    brightCore.position.y = 0.048;
    head.add(cup, blossom, brightCore);
    return head;
  }

  // 3 Tiers of U-curved Arms + C-Scrolls (6 + 6 + 4 = 16 side flowers + 1 apex = 17 blossoms)
  const tierSpecs = [
    { count: 6, hubY: 0.285, dipY: 0.218, tipR: 0.212, tipY: 0.342, angleOffset: 0 },
    { count: 6, hubY: 0.434, dipY: 0.376, tipR: 0.178, tipY: 0.492, angleOffset: Math.PI / 6 },
    { count: 4, hubY: 0.578, dipY: 0.532, tipR: 0.132, tipY: 0.622, angleOffset: Math.PI / 4 },
  ];

  tierSpecs.forEach((tier) => {
    for (let i = 0; i < tier.count; i++) {
      const ang = (i / tier.count) * Math.PI * 2 + tier.angleOffset;
      const armBranch = new THREE.Group();
      armBranch.rotation.y = ang;

      const armCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.032, tier.hubY, 0),
        new THREE.Vector3(tier.tipR * 0.36, tier.dipY, 0),
        new THREE.Vector3(tier.tipR * 0.82, tier.dipY + 0.022, 0),
        new THREE.Vector3(tier.tipR, tier.tipY, 0),
      ]);
      const armTube = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 12, 0.006, 6, false), M.lampGoldenArm);
      armTube.castShadow = true;
      armBranch.add(armTube);

      const scrollCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.030, tier.hubY - 0.028, 0),
        new THREE.Vector3(tier.tipR * 0.28, tier.dipY - 0.018, 0),
        new THREE.Vector3(tier.tipR * 0.46, tier.dipY + 0.010, 0),
        new THREE.Vector3(tier.tipR * 0.36, tier.dipY + 0.022, 0),
      ]);
      const scrollTube = new THREE.Mesh(new THREE.TubeGeometry(scrollCurve, 9, 0.0036, 5, false), M.lampGoldenArm);
      armBranch.add(scrollTube);

      const flowerHead = createGoldenLotusHead();
      flowerHead.position.set(tier.tipR, tier.tipY - 0.004, 0);
      armBranch.add(flowerHead);
      root.add(armBranch);
    }
  });

  const apexFlower = createGoldenLotusHead();
  apexFlower.position.set(0, 0.668, 0);
  apexFlower.scale.setScalar(1.06);
  root.add(apexFlower);


  return root;
}
