import { INCENSE_STICKS, INCENSE_STICK_BASE_Y } from "../../../features/temple/incense/incenseRitual.ts";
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
  crimsonStemMat.name = 'incense-stem';
  const incenseCoatMat = new THREE.MeshStandardMaterial({ color: '#9c7a54', roughness: 0.88 });
  incenseCoatMat.name = 'incense-coat';
  const emberMat = new THREE.MeshStandardMaterial({ color: '#ff551a', emissive: '#ff3800', emissiveIntensity: 0 });

  emberMat.name = 'incense-ember';
  const tipAshMat = new THREE.MeshStandardMaterial({ color: '#b7afa5', roughness: 0.96 });
  tipAshMat.name = 'incense-tip-ash';

  const sticks = INCENSE_STICKS;

  sticks.forEach((cfg) => {
    const st = new THREE.Group();
    st.position.set(cfg.x, INCENSE_STICK_BASE_Y, cfg.z);
    st.rotation.set(cfg.rx, 0, cfg.rz);

    const redFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0026, 0.11, 10), crimsonStemMat);
    redFoot.position.y = 0.055;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.0042, 0.282, 12), incenseCoatMat);
    body.position.y = 0.251;
    body.castShadow = true;
    const ember = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 6, 6), emberMat);
    ember.position.y = 0.394;
    const tipAsh = new THREE.Mesh(new THREE.CylinderGeometry(0.0036, 0.004, 0.008, 10), tipAshMat);
    tipAsh.position.y = 0.398; // 0.318 + 0.402 = 0.720 m exact total height!

    st.add(redFoot, body, ember, tipAsh);
    root.add(st);


  });

  return root;
}
