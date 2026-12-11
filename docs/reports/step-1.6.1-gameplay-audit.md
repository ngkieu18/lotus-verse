# LotusVerse — Step 1.6.1 Gameplay Audit & Bug Fix

**Audit date:** 2026-12-10  
**Scope:** gameplay steps 1.3–1.6; no new gameplay feature scope.

## Summary

The reported “player does not move” was not reproduced as an application defect. During the browser automation attempt, Chrome still reported focus on the address bar when WASD was sent. Those keystrokes therefore did not reach the page's `window` keyboard listeners. The visible temple scene did render in Chrome. Because page-focused input could not be established, the movement failure remains **NOT_TESTED in the browser**, rather than a confirmed app bug.

Code inspection found the expected path: `usePlayerControls` stores pressed key codes in a ref; `Player` reads that ref in R3F `useFrame`; player movement is enabled when neither the altar menu nor sitting state is active; and the spawn at `(0, 0, 9.5)` does not overlap the configured colliders. Forward movement at camera yaw `0` produces a negative Z displacement. No code path was found that rejects every movement step at spawn.

One syntax error was introduced while extracting movement math for unit testing: the local `delta` name shadowed the `useFrame` callback parameter. Production build caught it; the local was renamed `movementDelta`. This was fixed before final checks.

## Findings and severity

| Severity | Finding | Status |
| --- | --- | --- |
| P2 verification blocker | Chrome automation kept focus on the address bar, so sent WASD did not exercise the page keyboard listener. | Confirmed tool/focus issue; player input remains browser NOT_TESTED. |
| P2 verification gap | Direct DevTools console inspection and manual gameplay sequences were unavailable. | NOT_TESTED. Historical dev log contains `GameWorld` module-not-found errors during an earlier transient file-edit state; subsequent log entries show successful recompiles, and current route responds. This does not establish a clean browser console. |
| P3 coverage gap | Before this audit, automated tests covered seating only; collision, movement-vector and general interaction logic lacked unit tests. | Fixed by adding unit coverage. |
| P3 audit-edit issue | Initial build after extracting movement logic failed because a local variable reused the `useFrame` parameter name. | Fixed; final build passes. |

No confirmed gameplay logic defect was found in the audited input, player loop, camera enablement, spawn collision, collision resolver, interaction filter or seating exit logic by source inspection and pure-logic tests.

## Audited input and movement path

1. `usePlayerControls` listens on `window` for `keydown`/`keyup`; recognized movement codes are stored in a `Set` held by `useRef`, not React state.
2. `window.blur` and `document.visibilitychange` clear the pressed-key set. Disabling movement also clears it.
3. `Player` reads the ref from `useFrame`; `menuOpen` disables movement and camera, while `seated` disables movement but leaves the camera enabled.
4. Keyboard input is normalized, transformed by camera yaw, scaled by walk/run speed and delta time, then passed to collision resolution.
5. Collision advances in substeps of at most 0.1 world units and resolves X/Z separately, allowing tangential sliding.
6. Spawn `(0, 0, 9.5)` is clear of all configured colliders; the initial forward vector is `(approximately 0, -walkSpeed)` in X/Z.

### Browser evidence and limitation

- Chrome screenshot showed the rendered temple, player placeholder and meditation pads.
- Chrome accessibility state still identified its address/search bar as the focused element when WASD was sent. The player did not visibly move during that attempt.
- This establishes that the automation attempt did not reliably deliver page keyboard input. It does not prove that user-focused WASD movement works or fails.
- No screenshot file was exported. No browser-console capture was available.

## Changes made

- Added `src/game/systems/movement.ts` with a pure camera-relative movement delta function and used it from `Player`.
- Added `tests/gameplay.test.mjs` for movement vectors, spawn/collision, sliding/tunneling resistance, and interaction eligibility/range/nearest-target selection.
- Extended `tests/seating.test.mjs` coverage remains in place for exactly 20 stable seats, ownership-safe claim/release, nearest available seat, and safe standing position search.
- Added the tests to the existing `test:seating` npm script; no dependency was added.
- Fixed the audit-introduced `delta` variable shadowing by naming the movement result `movementDelta`.

## Automated test results

| Check | Result | Evidence |
| --- | --- | --- |
| Unit tests | **PASS** | `npm run test:seating`: 7 tests passed, 0 failed. |
| Lint | **PASS** | `npm run lint` completed with no warnings/errors. |
| TypeScript | **PASS** | `npm run typecheck` completed with no errors. |
| Production build | **PASS** | `npm run build` compiled and generated `/temple`. |
| Route runtime | **PASS (HTTP only)** | `http://localhost:3000/temple` returned 200; this is not counted as gameplay verification. |
| Browser visual render | **PASS (limited)** | Screenshot showed the scene rendering. It does not verify controls or the whole layout. |
| Browser input/gameplay | **NOT_TESTED** | Automation remained focused on Chrome's address bar. |
| Browser runtime console | **NOT_TESTED** | DevTools console could not be inspected. Development server log has historical transient compile errors and later successful compilation entries. |

## Gameplay acceptance matrix

| Step / case | Status | Notes |
| --- | --- | --- |
| 1.3 — Rendered hall and player visible | **PASS (limited visual observation)** | Scene visible in Chrome screenshot; this is not a full interior/layout review. |
| 1.3 — Exact dimensions, altar placement, all 20 pads and camera coverage | **NOT_TESTED** | No complete visual sweep or measurement was performed. Seat count is separately unit-tested from config. |
| 1.4 — WASD and arrow-key movement | **NOT_TESTED** | Browser keys went to the address bar. |
| 1.4 — Walk/run, diagonal normalization and camera-relative direction | **PASS (unit logic only)** | Movement math is unit-tested; live input is not. |
| 1.4 — Wall, column and altar collision; sliding; movement at low FPS | **PASS (unit subset) / NOT_TESTED (browser)** | Generic wall tunneling/sliding and spawn clearance tested. Individual scene colliders and variable-frame browser behavior not exercised. |
| 1.4 — Follow camera, rotate and zoom | **NOT_TESTED** | No verified camera input sequence. |
| 1.4 — Clear held keys after focus loss | **NOT_TESTED** | Listener/clear logic inspected only. |
| 1.5 — Altar HUD in/out range and outside-range rejection | **PASS (unit logic only) / NOT_TESTED (browser)** | Eligibility/range behavior tested generically, not in scene. |
| 1.5 — E opens the five-option menu once | **NOT_TESTED** | No page-focused keypress verified. Menu option count was not separately asserted by a test. |
| 1.5 — Menu locks/restores movement and camera; Escape/close | **NOT_TESTED** | Props and event path inspected only. |
| 1.6 — Exactly 20 unique seat IDs | **PASS (unit)** | 20 seats and 20 distinct IDs. |
| 1.6 — Nearest available seat; occupied/out-of-range rejection | **PASS (unit)** | Tested using seating and interaction system functions. |
| 1.6 — Seat snap/orientation and sitting pose | **NOT_TESTED** | Player/scene interaction not exercised in browser. |
| 1.6 — Sitting locks movement but leaves camera; E stands/releases seat | **NOT_TESTED** | State wiring inspected, not browser exercised. |
| 1.6 — Safe stand position or remain seated if blocked | **PASS (unit logic only)** | Free-point selection and fully blocked exit behavior tested. Player transition not browser exercised. |
| 1.6 — No conflict with altar/menu; held E is one-shot | **NOT_TESTED** | No live input sequence verified. |

## Manual browser checklist still required

1. Click the temple canvas so the page, rather than Chrome's address bar, has focus.
2. Press each of W/A/S/D and each arrow key; verify the player moves in the expected camera-relative direction.
3. Compare walk and Shift-run distance over a measured interval; try diagonal movement and verify it is not faster.
4. Walk into both side walls, columns and altar; check that the player stops and can slide along edges. Repeat while running.
5. Rotate the camera with right mouse drag and zoom both directions; verify it follows and does not pass through hall geometry.
6. Hold a movement key, switch tabs, return and verify movement stops until a new key press.
7. Approach and leave the altar range; verify HUD visibility, E menu, all five options, movement/camera lock, Escape and close-button restoration.
8. Approach nearby meditation pads; verify the nearest available seat is selected, E seats the player at the pad facing -Z, movement stops while camera remains usable, and E stands up safely and frees the seat.
9. Repeat E while held, test occupied-seat rejection and confirm altar interaction does not conflict with seating.
10. Inspect DevTools Console during the full sequence and record any runtime errors.

## Step 1.7 recommendation

**NO-GO for Step 1.7 pending manual gameplay acceptance.** Automated logic checks, build and route are healthy, but core browser controls and transitions have not been verified with page-focused input. Complete the manual checklist and inspect the runtime console before asset integration.
