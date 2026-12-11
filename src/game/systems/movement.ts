export function calculateMovementDelta(
  forwardInput: number,
  strafeInput: number,
  yaw: number,
  speed: number,
  deltaSeconds: number,
) {
  const inputLength = Math.hypot(forwardInput, strafeInput);
  if (inputLength === 0 || speed <= 0 || deltaSeconds <= 0) return { x: 0, z: 0 };
  const forward = forwardInput / Math.max(1, inputLength);
  const strafe = strafeInput / Math.max(1, inputLength);
  return {
    x: (-Math.sin(yaw) * forward + Math.cos(yaw) * strafe) * speed * deltaSeconds,
    z: (-Math.cos(yaw) * forward - Math.sin(yaw) * strafe) * speed * deltaSeconds,
  };
}
