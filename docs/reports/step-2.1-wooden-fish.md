# Step 2.1 — Wooden fish gameplay

## Implemented

The altar's existing five-action menu opens a wooden fish panel when the player chooses “Gõ mõ tích công đức”. The panel has a strike button, in-game merit and strike totals, a sound toggle, and a return button. The existing menu lock keeps player movement disabled while the action is open.

Each accepted click adds one in-game merit point and one strike. The service applies a 450 ms cooldown. Progress is read from and written to `localStorage` under `lotusverse:wooden-fish:v1`. The score belongs to the current browser installation and is not account-verified or spiritual merit. Invalid or unavailable storage falls back to session-only counting.

The existing wooden fish mallet remains a separate mesh group. A strike counter from the panel triggers a single 300 ms swing in `useFrame`. Delta time advances the motion. The mallet lifts and moves toward the fish, then returns to its measured floor-level resting transform. The fish pedestal stays stationary. No React state changes occur per animation frame.

The sound module adapts the supplied Gemini `WoodenFishCocCocEngine` 48 kHz synthesis path, including filtered wood impact, short cavity modes and brief room reflections. It omits the studio tuning UI and WAV export. One `AudioContext` and one generated buffer are reused while the action is open. Audio starts after a user click, is skipped when muted or unsupported, and is closed on leaving the action or unmounting the temple. A small 120 ms delay places the sound near the visual impact.

## Files

- Added `src/features/temple/wooden-fish/woodenFishService.ts`
- Added `src/features/temple/wooden-fish/woodenFishAudio.ts`
- Added `src/components/temple/WoodenFishPanel.tsx`
- Added `tests/wooden-fish.test.mjs`
- Updated `src/components/temple/InteractionPanel.tsx`
- Updated `src/game/core/TempleCanvas.tsx` and `src/game/core/GameWorld.tsx`
- Updated `src/game/scenes/MainHallScene.tsx` and `src/game/environment/Altar.tsx`
- Updated `src/game/environment/altar/WoodenFish.tsx` and `WoodenFishMallet.tsx`
- Updated `package.json` to include the new unit test

No downloaded audio or model asset was added.

## Verification

- Unit tests cover accepted and rate-limited strikes, local storage restoration, invalid storage, and existing gameplay and geometry. 21/21 passed.
- Lint, typecheck and production build all passed.
- Browser audio output, visible strike contact, menu behavior and refresh persistence are **NOT_TESTED** here because the project prohibits browser automation. The user will verify those in the browser.

## Limitations

Local storage can be cleared or edited by the user. The score is prototype data. Browser audio policies and hardware determine whether the synthesized sound can be played. The visual swing is a brief procedural movement and has no physical impact simulation.
