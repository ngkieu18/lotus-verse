export const malletSwingDuration = 0.3;

export function advanceMalletStrike(previous: number, delta: number) {
  const next = Math.min(1, previous + Math.min(Math.max(delta, 0), 0.1) / malletSwingDuration);
  const contact = previous < 0.5 && next >= 0.5;
  const progress = contact ? 0.5 : next;
  return { progress, contact, swing: Math.sin(Math.PI * progress) };
}
