import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";

const modelPath = new URL("../public/assets/models/altar/kamakura-great-buddha-statue.glb", import.meta.url);

function readGlb(buffer) {
  assert.equal(buffer.toString("ascii", 0, 4), "glTF");
  assert.equal(buffer.readUInt32LE(4), 2);
  assert.equal(buffer.readUInt32LE(8), buffer.length);

  let offset = 12;
  let json;
  while (offset < buffer.length) {
    const chunkLength = buffer.readUInt32LE(offset);
    const chunkType = buffer.readUInt32LE(offset + 4);
    if (chunkType === 0x4e4f534a) json = JSON.parse(buffer.toString("utf8", offset + 8, offset + 8 + chunkLength));
    offset += chunkLength + 8;
  }

  assert.ok(json, "GLB must contain a glTF JSON chunk");
  return json;
}

test("Kamakura Buddha prototype matches verified GLB metadata and checksum", async () => {
  const buffer = await readFile(modelPath);
  const gltf = readGlb(buffer);
  const mesh = gltf.meshes[0];
  const primitive = mesh.primitives[0];
  const position = gltf.accessors[primitive.attributes.POSITION];
  const indices = gltf.accessors[primitive.indices];
  const imageBytes = gltf.images.reduce((total, image) => total + gltf.bufferViews[image.bufferView].byteLength, 0);
  const source = await readFile(new URL("../src/game/config/altar.ts", import.meta.url), "utf8");
  const size = position.max.map((max, axis) => max - position.min[axis]);
  const scale = Math.min(3.4 / size[1], 3.5 / size[0], 3.1 / size[2]);

  assert.equal(buffer.length, 2_107_028);
  assert.equal(createHash("sha256").update(buffer).digest("hex"), "49e9d7c6a0450593a2db09a8e1ed6fecc079e800f531036d773450218f9e6ab0");
  assert.equal(indices.count / 3, 19_596);
  assert.equal(mesh.primitives.length, 1);
  assert.equal(gltf.materials.length, 1);
  assert.equal(gltf.images.length, 3);
  assert.equal(imageBytes, 1_371_997);
  assert.deepEqual(position.min.map((min, axis) => Number((position.max[axis] - min).toFixed(6))), [1.867745, 1.918123, 1.634725]);
  assert.match(source, /rotationY:\s*0/);
  assert.match(source, /targetHeight:\s*3\.4/);
  assert.ok(Math.abs(size[1] * scale - 3.4) < 1e-6);
  assert.ok(size[0] * scale < 3.5);
  assert.ok(size[2] * scale < 3.1);
});
