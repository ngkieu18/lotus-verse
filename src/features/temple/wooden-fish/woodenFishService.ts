export type WoodenFishProgress = { merit: number; strikes: number };

export const strikeIntervalMs = 450;
export const storageKey = "lotusverse:wooden-fish:v1";
export const emptyProgress: WoodenFishProgress = { merit: 0, strikes: 0 };

export function recordStrike(progress: WoodenFishProgress, now: number, previous: number, ownsSeat: boolean) {
  if (!ownsSeat || now - previous < strikeIntervalMs) return null;
  return { merit: progress.merit + 1, strikes: progress.strikes + 1 };
}

export function readProgress(storage: Pick<Storage, "getItem">): WoodenFishProgress {
  try {
    const raw = storage.getItem(storageKey);
    if (!raw) return { ...emptyProgress };
    const value = JSON.parse(raw);
    if (Number.isSafeInteger(value.merit) && value.merit >= 0
      && Number.isSafeInteger(value.strikes) && value.strikes >= 0) return value;
  } catch {
    // Storage can be unavailable in privacy modes.
  }
  return { ...emptyProgress };
}

export function saveProgress(storage: Pick<Storage, "setItem">, progress: WoodenFishProgress) {
  try {
    storage.setItem(storageKey, JSON.stringify(progress));
  } catch {
    // The current session can still count strikes.
  }
}
