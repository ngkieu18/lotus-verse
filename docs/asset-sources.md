# LotusVerse asset sources

Tracking source, license, and technical details for third-party assets used by the project. CC0 does not require attribution, but the project records creator/source for provenance.

| Asset ID | File | Source / author | License | Resolution / maps | Size | Hash |
|---|---|---|---|---|---:|---|---|
| `polyhaven-wood-planks` | `public/assets/textures/wood_planks_diff_1k.jpg` | [Poly Haven — Wood Planks](https://polyhaven.com/a/wood_planks), Amal Kumar | [CC0](https://polyhaven.com/license) | 1K diffuse/base color, JPEG | 609,525 B | `922505c35c2d0dc6a44da7ac77757134` | Integrated on existing wood-colored hall boxes (columns, trim, plinths). |
| `polyhaven-wood-planks-rough` | `public/assets/textures/wood_planks_rough_1k.jpg` | [Poly Haven — Wood Planks](https://polyhaven.com/a/wood_planks), Amal Kumar | [CC0](https://polyhaven.com/license) | 1K roughness, JPEG | 299,757 B | `69c9313315808cc9d858a648c2335fec` | Integrated as shared wood roughness map. |
| `mint-kamakura-great-buddha-prototype` | `public/assets/models/altar/kamakura-great-buddha-statue.glb` | [Mint — Kamakura Great Buddha Statue](https://mint.gg/free-3d-models/kamakura-great-buddha-statue), generated with Mint Modeler | [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) | GLB 2.0; 1 mesh, 1 material; embedded diffuse JPEG (561,375 B), ORM JPEG (265,663 B), normal JPEG (544,959 B) | 2,107,028 B | `SHA-256: 49e9d7c6a0450593a2db09a8e1ed6fecc079e800f531036d773450218f9e6ab0` | Integrated as temporary prototype; 19,596 triangles, bounds 1.867745 × 1.918123 × 1.634725 m (X/Y/Z). Uniform scale fitted to 1 m target height and ≤1.2 × 0.95 m footprint; rotated 180° about Y to face +Z. Replaceable by a Vietnamese stylized statue later. |

**Current downloaded texture payload:** 909,282 bytes (about 0.91 MB decimal / 0.867 MiB), below the 12 MB asset budget proposed in the Step 1.7.1 audit. Only the 1K JPEG diffuse and roughness maps for Wood Planks remain. The two Clay Roof Tiles maps were removed in Step 1.7.2.1 and the roof now uses a solid material. The altar statue GLB adds 2,107,028 bytes; total downloaded texture + model payload is now 3,016,310 bytes. Poly Haven states that its assets are CC0 and that attribution is not required; attribution is retained here for provenance.

The floor tile pattern is generated in code as a 256×256 `DataTexture`; it is not a downloaded third-party asset and has no external license dependency.
