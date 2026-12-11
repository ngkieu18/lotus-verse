# LotusVerse — Step 1.7.3: Hall Architecture

**Status:** Implemented; automated checks pass. Visual/runtime sign-off is incomplete because the available Chrome session reports that WebGL is unsupported.

## Approach

Blender was not available from `PATH` or the usual Windows installation directories. The hall was therefore built from lightweight procedural geometry, shared materials, and instanced repeated beams. No external model or texture was downloaded, and no dependency was added.

The roof uses two subdivided surfaces (10 × 32 cells per slope) with a restrained raised curve along the eaves and end corners. Eaves, ridge, end trims, gables, timber framing, and the entrance are separate visual components. Gable edges use the same roof height function at the front and rear planes to close the roof/wall seam. The roof shares the existing solid terracotta material and has no roof texture.

## Geometry and gameplay invariants

| Element | Implemented dimensions / placement |
|---|---|
| Hall floor | 16 × 24 m, unchanged |
| Hall target height | 8 m; roof ridge peaks at about 8.04 m at the upturned ends |
| Roof visual footprint | About 17.2 × 25.1 m including eaves |
| Main entrance | 4 m clear visual width between jambs, derived from `hall.doorWidth`; rendered at the existing front wall |
| Columns | Same 12 collider-derived X/Z positions; octagonal timber shafts, bases within collider footprint, and capitals |
| Player spawn, altar, interaction, seats | Configuration and IDs unchanged |

The existing front wall collider opening is wider than the nominal `hall.doorWidth` (the front wall colliders leave an 8 m gap). This implementation does not change colliders or movement bounds; the wooden entrance frame marks the configured 4 m central opening. Gameplay remains clamped inside the hall until the courtyard step.

## Layout sketch

```text
                         REAR / ALTAR (-Z)
┌────────────────────────────────────────────┐
│  4 × 3 m columns      altar       columns  │
│                                            │
│  seats × 10     3 m aisle     seats × 10   │
│                                            │
│  paired timber posts and roof trusses      │
│                                            │
├──────┐       4 m framed door       ┌───────┤
└──────┴────────── FRONT (+Z) ───────┴───────┘
```

## Files changed

- `src/game/environment/MainHall.tsx` — reduced to the hall assembly.
- `src/game/environment/HallInstancing.tsx` — small shared instancing helper for repeated static parts.
- `src/game/environment/HallWalls.tsx` — floor, walls, and roof-aligned front/rear gables.
- `src/game/environment/HallColumns.tsx` — the 12 existing collider-aligned columns.
- `src/game/environment/HallCeiling.tsx` — tie beams, rafters, purlins, and ceiling members.
- `src/game/environment/HallRoof.tsx` — curved roof planes, eaves, ridge, and end trims.
- `src/game/environment/HallEntrance.tsx` — threshold, frame, and exterior steps.
- `src/game/materials/TempleMaterials.tsx` — shared roof material renders both roof faces.
- `docs/reports/step-1.7.3-hall-architecture.md` — this report.

No change was made to `hall.ts`, `seats.ts`, player/controller, camera, collision, interaction, or seating logic. Existing wood and floor textures remain unchanged. There are no new assets.

## Performance notes

- Roof surface topology: **1,280 triangles** (calculated from 2 × 10 × 32 cells × 2 triangles).
- New hall architecture: approximately **2,594 triangles**, calculated from the source geometry primitives; excludes altar, player, and the 20 existing cushions.
- Architectural scene objects: **24 expected draw calls** before shadow passes (static source count; not measured from a live renderer). Repeated columns, beams, trims, and entrance pieces use instanced meshes.
- No new texture bytes; no asset payload added.
- FPS, GPU memory, and actual renderer draw calls: **NOT MEASURED** because the available browser could not initialize WebGL.

These counts are well below the audit's 100k visible-triangle and 100 desktop draw-call targets for architecture alone. This is a source-based estimate, not a device benchmark.

## Verification

| Check | Result |
|---|---|
| ESLint | PASS — `npm.cmd run lint` |
| TypeScript | PASS — `npm.cmd run typecheck` |
| Existing gameplay/unit suite | PASS — 7/7 tests via `npm.cmd run test:seating` |
| Production build | PASS — `npm.cmd run build`; `/temple` generated |
| Browser scene screenshot (before/after) | NOT TESTED — both observations showed the app's “Trình duyệt này không hỗ trợ WebGL” fallback, not the rendered scene |
| Visual checks from outside/interior and roof seams | NOT TESTED — no WebGL render was available to inspect |
| Runtime console, gameplay regression in browser | NOT TESTED — the scene did not initialize in the available browser session |
| FPS / live triangles / live draw calls | NOT TESTED — no renderer was created |

The browser observation proves that the route loaded and the fallback was visible; it does not prove the hall rendered correctly. A screenshot of the hall itself could not be produced in this environment.

## Limitations and next verification

1. Review exterior, interior, and entrance views in a browser with working WebGL. In particular, inspect roof/gable seams, lighting under the roof, eave silhouette, and the wooden frame.
2. Test movement near the entrance frame and columns, and re-check camera clearance, altar interaction, and seating after visual approval.
3. Capture before/after screenshots and measure renderer info/FPS on the target desktop and a representative mobile device.

No work from Step 1.7.4 is included.
