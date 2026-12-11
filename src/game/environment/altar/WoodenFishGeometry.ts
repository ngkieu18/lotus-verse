import * as THREE from 'three';
import type { RitualMaterials } from './ritualMaterials.ts';

export function buildCarvedWoodenFish(M: RitualMaterials) {
  const root = new THREE.Group();
  root.name = 'wooden-fish';

  const platformH = 0.12;
  const pedProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.415, 0.0),
    new THREE.Vector2(0.422, 0.024),
    new THREE.Vector2(0.388, 0.052),
    new THREE.Vector2(0.376, 0.098),
    new THREE.Vector2(0.392, 0.114),
    new THREE.Vector2(0.372, 0.120),
    new THREE.Vector2(0.0, 0.120),
  ];
  const pedestal = new THREE.Mesh(new THREE.LatheGeometry(pedProfile, 28), M.cinnabarLacquer);
  pedestal.castShadow = true;
  pedestal.receiveShadow = true;
  root.add(pedestal);

  // Inlaid Bronze Trim Rings on the 0.12m Cinnabar Pedestal
  const topRim = new THREE.Mesh(new THREE.TorusGeometry(0.384, 0.0085, 6, 31), M.gildedRim);
  topRim.rotation.x = Math.PI / 2;
  topRim.position.y = 0.116;
  const botRim = new THREE.Mesh(new THREE.TorusGeometry(0.418, 0.0065, 6, 31), M.gildedRim);
  botRim.rotation.x = Math.PI / 2;
  botRim.position.y = 0.022;
  root.add(topRim, botRim);


  // 2. Plump Round Crimson-Red Fabric Cushion atop the 0.12m pedestal (Y = 0.12m to 0.215m)
  const cushionGroup = new THREE.Group();
  cushionGroup.position.y = platformH;
  root.add(cushionGroup);

  const cushionProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.255, 0.0),
    new THREE.Vector2(0.302, 0.026),
    new THREE.Vector2(0.312, 0.058),
    new THREE.Vector2(0.282, 0.088),
    new THREE.Vector2(0.195, 0.096),
    new THREE.Vector2(0.0, 0.076),
  ];
  const redCushion = new THREE.Mesh(new THREE.LatheGeometry(cushionProfile, 26), M.crimsonCushion);
  redCushion.castShadow = true;
  redCushion.receiveShadow = true;
  cushionGroup.add(redCushion);

  const redPiping = new THREE.Mesh(new THREE.TorusGeometry(0.306, 0.0065, 6, 29), M.crimsonCushion);
  redPiping.rotation.x = Math.PI / 2;
  redPiping.position.y = 0.062;
  cushionGroup.add(redPiping);

  const fishPivot = new THREE.Group();
  fishPivot.name = 'wooden-fish-body';
  fishPivot.position.set(0, 0.352, 0.012);
  fishPivot.rotation.x = -0.14;
  root.add(fishPivot);

  const bodyGeo = new THREE.SphereGeometry(1, 96, 72);
  const pos = bodyGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const baseCol = new THREE.Color('#ffffff');
  const grooveCol = new THREE.Color('#b29d8a');
  const cavityCol = new THREE.Color('#5b4738');
  const tmpCol = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const nx = pos.getX(i);
    const ny = pos.getY(i);
    const nz = pos.getZ(i);

    const signX = Math.sign(nx);
    const signY = Math.sign(ny);
    const signZ = Math.sign(nz);

    // Large Abbot's Mõ Đại proportions (~48cm wide × 51cm deep, crown reaching Y = 0.52m)
    let x = signX * Math.pow(Math.abs(nx), 0.68) * 0.242;
    let y = signY * Math.pow(Math.abs(ny), 0.78) * 0.174;
    let z = signZ * Math.pow(Math.abs(nz), 0.74) * 0.262;

    const zNorm = z / 0.262;
    x *= 0.94 + zNorm * 0.07;

    if (y < -0.085) {
      y = -0.085 + (y + 0.085) * 0.48;
    }

    if (z > 0.02 && y > -0.04) {
      const frontSlope = Math.max(0, (z - 0.02) / 0.24);
      y -= frontSlope * frontSlope * 0.052;
    }

    let aoFactor = 0.0;

    // A. 6 Wavy Serrated Front Teeth (6 răng cưa lượn sóng) + 2 Angled Corner Chamfers
    if (z > 0.165 && y < 0.016 && y > -0.09) {
      const lipMask = Math.min(1, (z - 0.165) / 0.08) * (1 - Math.abs(y + 0.034) / 0.07);
      if (lipMask > 0) {
        if (Math.abs(x) < 0.135) {
          const toothPhase = ((x + 0.135) / 0.27) * 6;
          const vWave = Math.abs((toothPhase % 1) - 0.5) * 2;
          z += (vWave - 0.45) * 0.028 * lipMask;
          y -= (1 - vWave) * 0.013 * lipMask;
          aoFactor = Math.max(aoFactor, (1 - vWave) * 0.68 * lipMask);
        } else {
          // 2 Angled corner chamfers
          z += 0.016 * lipMask;
        }
      }
    }

    // B. Lower Horizontal Slit Mouth under the 6 teeth
    if (z > 0.18 && y < -0.044 && y > -0.084 && Math.abs(x) < 0.168) {
      const slitMask = (1 - Math.pow((y + 0.064) / 0.02, 2)) * (1 - Math.pow(x / 0.168, 4));
      if (slitMask > 0) {
        z -= slitMask * 0.12;
        aoFactor = Math.max(aoFactor, Math.min(1, slitMask * 1.45));
      }
    }

    // C. Deep Rounded-Rectangular Hollow Mouth Cavity Slot (Hốc âm khoét sâu mặt trước/trên)
    if (z > 0.02 && y > -0.05) {
      const cx = x / 0.084;
      const cz = (z - 0.105) / 0.062;
      const rectDist = Math.pow(Math.abs(cx), 3.2) + Math.pow(Math.abs(cz), 3.2);
      if (rectDist < 1.35) {
        const cavMask = Math.max(0, 1 - Math.pow(rectDist / 1.35, 1.8));
        y -= cavMask * 0.078;
        z -= cavMask * 0.042;
        aoFactor = Math.max(aoFactor, Math.min(1, cavMask * 1.48));
      }
    }

    // D. Carved 3 Arched Rows of Fish Scales + Symmetrical S-Curved Fin Grooves + Cheek Leaf Strokes
    if (y > -0.03) {
      const scaleRows = [
        { zCenter: 0.030, count: 3, span: 0.118 },
        { zCenter: -0.009, count: 4, span: 0.145 },
        { zCenter: -0.048, count: 3, span: 0.118 },
      ];
      scaleRows.forEach((row) => {
        if (Math.abs(x) < row.span * 0.55) {
          const cellW = row.span / row.count;
          const localCellX = (((x + row.span / 2) % cellW) + cellW) % cellW - cellW / 2;
          const archZ = row.zCenter + (1 - Math.pow(localCellX / (cellW * 0.5), 2)) * 0.024;
          const dArch = Math.abs(z - archZ);
          if (dArch < 0.007) {
            const g = 1 - dArch / 0.007;
            y -= g * 0.006;
            aoFactor = Math.max(aoFactor, g * 0.80);
          }
        }
      });

      const ax = Math.abs(x);
      if (ax > 0.07 && ax < 0.23) {
        const targetX = 0.102 + ((z + 0.15) / 0.36) * 0.096 + Math.sin((z + 0.12) * 13.5) * 0.017;
        const dSweep = Math.abs(ax - targetX);
        if (dSweep < 0.0085 && z > -0.17 && z < 0.215) {
          const g = 1 - dSweep / 0.0085;
          y -= g * 0.007;
          x -= signX * g * 0.004;
          aoFactor = Math.max(aoFactor, g * 0.84);
        }

        if (z > 0.07 && z < 0.22 && ax > 0.096) {
          const chev = Math.abs(((z - ax * 0.55) * 26) % 1 - 0.5) * 2;
          if (chev < 0.26) {
            const g = 1 - chev / 0.26;
            y -= g * 0.0048;
            aoFactor = Math.max(aoFactor, g * 0.74);
          }
        }
      }

      if (z < -0.045 && z > -0.19 && ax > 0.028 && ax < 0.14) {
        const dSwirl = Math.abs(Math.hypot(ax - 0.08, z + 0.112) - 0.048);
        if (dSwirl < 0.0075) {
          const g = 1 - dSwirl / 0.0075;
          y -= g * 0.006;
          aoFactor = Math.max(aoFactor, g * 0.80);
        }
      }
    }

    pos.setXYZ(i, x, y, z);

    if (aoFactor > 0.85) {
      tmpCol.copy(grooveCol).lerp(cavityCol, (aoFactor - 0.85) / 0.15);
    } else {
      tmpCol.copy(baseCol).lerp(grooveCol, aoFactor / 0.85);
    }
    colors[i * 3] = tmpCol.r;
    colors[i * 3 + 1] = tmpCol.g;
    colors[i * 3 + 2] = tmpCol.b;
  }

  bodyGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  bodyGeo.computeVertexNormals();

  const fishBodyMesh = new THREE.Mesh(bodyGeo, M.carvedJackfruit);
  fishBodyMesh.castShadow = true;
  fishBodyMesh.receiveShadow = true;
  fishPivot.add(fishBodyMesh);

  // Raised Carved Round Pearl (Viên ngọc châu) centered between cavity slot and the 6 serrated teeth
  const pearlGroup = new THREE.Group();
  pearlGroup.position.set(0, 0.102, 0.190);
  pearlGroup.rotation.x = 0.48;
  const pearlSphere = new THREE.Mesh(new THREE.SphereGeometry(0.020, 12, 10), M.turnedJackfruit);
  pearlSphere.scale.set(1, 0.65, 1);
  const pearlCradle = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0048, 6, 13), M.darkWoodCollar);
  pearlCradle.rotation.x = Math.PI / 2;
  pearlGroup.add(pearlSphere, pearlCradle);
  fishPivot.add(pearlGroup);

  return root;
}
