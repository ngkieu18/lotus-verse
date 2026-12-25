# Step 2.1.1 — Wooden fish seating and audio

## Revision — 2026-12-21

- A strike request now starts only the existing 300 ms mallet animation. The animation pauses exactly at its midpoint for one frame and emits a single contact event. The shared ritual flow adds one point and one strike, saves progress, and plays audio only on that event while the local player still occupies the officiant mat. Leaving the ritual before contact cancels the pending reward and sound.
- Audio is prepared on the user's strike click and starts at the animation contact event rather than at a fixed 120 ms delay. The existing two synthesized variants and small pitch/volume changes remain. No licensed recording is present in the workspace, so the actual timbre still needs a listening check.
- The occupied-seat message is now exactly “Vị trí gõ mõ đang có người sử dụng.” for both direct approach and the altar action.
- Added pure motion coverage for one contact event and return to rest; the 20 meditation seats and hall geometry were unchanged.
- Verification after this revision: 24/24 unit tests PASS; lint PASS; typecheck PASS; production build PASS. Browser visual/audio acceptance remains for the user.

## Changes

- `src/game/config/altar.ts` keeps the existing officiant mat and sets its prompt to “Ngồi gõ mõ”.
- `src/game/systems/seating.ts` rejects a second seat claim by the same player and exposes the occupied officiant mat with an unavailable message. The 20 meditation seats retain their IDs and positions.
- `src/game/entities/Player.tsx` uses the same seat collection for direct E interaction and requests from the altar menu. The menu request claims the officiant mat before positioning the player, with rollback if positioning fails. Ending the session checks for a collision-free standing point before releasing the seat. Local occupancy is released on scene unmount.
- `src/game/core/TempleCanvas.tsx`, `GameWorld.tsx`, `src/components/temple/InteractionPanel.tsx` and `WoodenFishPanel.tsx` route both entry paths into the same panel. The panel requires an occupied officiant mat before accepting a strike and provides “Kết thúc / Đứng dậy”. Failed claims and blocked standing attempts display a message.
- `src/game/controllers/useFollowCamera.ts` moves the existing camera to a closer, forward-facing ritual view while the local player sits on the officiant mat.
- `src/features/temple/wooden-fish/woodenFishService.ts` rejects scoring without an owned seat and retains the 450 ms cooldown and localStorage prototype persistence.
- `src/features/temple/wooden-fish/woodenFishAudio.ts` improves the existing Gemini 48 kHz synthesized sound with a slightly longer decay, two seeded variations, small playback-rate and volume variations. One audio context is reused while the ritual panel is active and closed afterward.
- `tests/seating.test.mjs` and `tests/wooden-fish.test.mjs` cover duplicate claims, occupied mat handling, the shared seat layout, scoring eligibility and cooldown.

## Seat and strike flow

Direct mat interaction claims the mat, seats the player facing the wooden fish, then opens the panel. Altar menu selection sends a seat request to the Player's existing frame loop. The panel opens only after the seat claim succeeds. Closing, Escape and the end button request a safe standing point. A blocked exit keeps the seat occupied and the panel open. The existing camera controller stays active during the ritual, while movement remains locked.

A valid button press starts one 300 ms mallet swing. At the visual contact event, the active ritual session gains one in-game point and one strike and plays one sound if enabled. The sound toggle does not affect scoring. Local storage is device-local prototype data, not an authenticated account balance or spiritual merit.

## Audio source

The audio is synthesized from the user-supplied `WoodenFishCocCocEngine` algorithm preserved in `docs/design/wooden-fish-audio.md`. There is **no downloaded recording**. A suitable recording with verified usage rights was not available within this workspace, so no external audio license is claimed. The actual timbre remains subject to the user's listening test.

## Verification

- Unit tests 22/22 PASS.
- Lint PASS.
- TypeScript check PASS.
- Production build PASS.
- Browser seating, camera framing, strike sound quality and visible mallet contact NOT_TESTED under the project's no-browser-automation rule.

## Remaining limits

Seat ownership exists in this local scene only. The score in localStorage can be edited or cleared. The sound remains synthesized until a suitable recording and its license are verified.
