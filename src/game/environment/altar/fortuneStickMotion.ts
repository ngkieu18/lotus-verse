import { MathUtils } from "three";
import { fortuneTiming } from "../../../features/temple/fortune/fortuneRitual.ts";

export const fortuneProps = {
  rimHeight: 0.39,
  tubeLift: 0.115,
  stickLength: 0.35,
  trayX: 0.45,
  trayZ: 0.04,
  traySurface: 0.023,
} as const;

export function releasedStickPose(time: number, origin: { x: number; y: number; z: number }) {
  const { rimHeight, tubeLift, stickLength, trayX, trayZ, traySurface } = fortuneProps;
  const elapsed = time - fortuneTiming.fall;
  const raise = MathUtils.smoothstep(elapsed, 0, 0.24);
  const clear = MathUtils.smoothstep(elapsed, 0.24, 0.50);
  const turn = MathUtils.smoothstep(elapsed, 0.50, 0.72);
  const gravity = MathUtils.clamp((elapsed - 0.72) / (fortuneTiming.land - fortuneTiming.fall - 0.72), 0, 1) ** 2;
  const clearanceY = rimHeight + stickLength / 2 + 0.035 + tubeLift;
  const raisedY = MathUtils.lerp(origin.y + tubeLift, clearanceY, raise);

  return {
    x: MathUtils.lerp(origin.x, trayX, clear),
    y: MathUtils.lerp(raisedY, traySurface + 0.0062, gravity),
    z: MathUtils.lerp(origin.z, trayZ, clear),
    rotation: -Math.PI / 2 * turn,
  };
}
