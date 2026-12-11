import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function createPointedCurvedPetalGeo(width: number, length: number, cupDepth: number, curlRad: number) {
  const uSeg = 4;
  const vSeg = 6;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iv = 0; iv <= vSeg; iv++) {
    const v = iv / vSeg;
    const profileW = Math.sin(Math.pow(v, 0.72) * Math.PI) * (1 - 0.16 * v);
    const halfW = (width * 0.5) * profileW;

    for (let iu = 0; iu <= uSeg; iu++) {
      const u = (iu / uSeg) * 2 - 1;
      const x = u * halfW;
      const crossCup = (1 - u * u) * cupDepth * Math.sin(v * Math.PI);
      const bendAngle = v * curlRad;
      const y = Math.cos(bendAngle * 0.55) * (v * length);
      const z = Math.sin(bendAngle) * (length * 0.36) - crossCup;

      positions.push(x, y, z);
      uvs.push(iu / uSeg, v);
    }
  }

  for (let iv = 0; iv < vSeg; iv++) {
    for (let iu = 0; iu < uSeg; iu++) {
      const a = iv * (uSeg + 1) + iu;
      const b = a + 1;
      const c = a + (uSeg + 1);
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function createMerged22PetalBlossomGeo() {
  const basePetal = createPointedCurvedPetalGeo(0.038, 0.070, 0.0095, 0.68);
  const parts: THREE.BufferGeometry[] = [];
  const layers = [
    { count: 8, radius: 0.019, tilt: 0.72, scale: 1.04, y: 0.003 },
    { count: 8, radius: 0.015, tilt: 0.44, scale: 0.92, y: 0.010, offset: 0.5 },
    { count: 6, radius: 0.010, tilt: 0.18, scale: 0.80, y: 0.017, offset: 0.25 },
  ];

  const mat4 = new THREE.Matrix4();
  const rotY = new THREE.Matrix4();
  const rotX = new THREE.Matrix4();
  const scl = new THREE.Matrix4();
  const trs = new THREE.Matrix4();

  layers.forEach((ly) => {
    for (let i = 0; i < ly.count; i++) {
      const ang = ((i + (ly.offset || 0)) / ly.count) * Math.PI * 2;
      const clone = basePetal.clone();
      scl.makeScale(ly.scale, ly.scale, ly.scale);
      rotX.makeRotationX(ly.tilt);
      rotY.makeRotationY(ang);
      trs.makeTranslation(Math.sin(ang) * ly.radius, ly.y, Math.cos(ang) * ly.radius);
      mat4.identity().multiply(trs).multiply(rotY).multiply(rotX).multiply(scl);
      clone.applyMatrix4(mat4);
      parts.push(clone);
    }
  });

  basePetal.dispose();
  const merged = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  return merged;
}
