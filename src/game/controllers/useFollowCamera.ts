import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { MathUtils, type Group, type Vector3 } from "three";
import { playerConfig } from "@/game/config/player";
import { hall } from "@/game/config/hall";
import { overlapsCollider } from "@/game/systems/collision";
import type { RitualAction } from "@/game/types/game";

export function useFollowCamera(player: React.RefObject<Group | null>, enabled = true, ritualView: RitualAction | null = null) {
  const { camera, gl } = useThree();
  const yaw = useRef(0);
  const pitch = useRef(0.32);
  const distance = useRef<number>(playerConfig.cameraDistance);
  const desired = useRef(camera.position.clone());
  const lookTarget = useRef(camera.position.clone());
  const dragging = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!ritualView) return;
    const before = [yaw.current, pitch.current, distance.current] as const;
    yaw.current = ritualView === "fortune" ? 0.64 : 0;
    pitch.current = ritualView === "fortune" ? 0.29 : 0.42;
    distance.current = playerConfig.cameraMinDistance;
    if (ritualView === "fortune") return () => {
      [yaw.current, pitch.current, distance.current] = before;
    };
  }, [ritualView]);

  useEffect(() => {
    const element = gl.domElement;
    const down = (event: PointerEvent) => {
      if (!enabled || event.button !== 2) return;
      dragging.current = true;
      lastPointer.current = { x: event.clientX, y: event.clientY };
      element.setPointerCapture(event.pointerId);
    };
    const move = (event: PointerEvent) => {
      if (!enabled || !dragging.current) return;
      const dx = event.clientX - lastPointer.current.x;
      const dy = event.clientY - lastPointer.current.y;
      yaw.current -= dx * playerConfig.cameraSensitivity;
      pitch.current = MathUtils.clamp(pitch.current + dy * playerConfig.cameraSensitivity, playerConfig.cameraMinPitch, playerConfig.cameraMaxPitch);
      lastPointer.current = { x: event.clientX, y: event.clientY };
    };
    const up = () => { dragging.current = false; };
    const context = (event: Event) => event.preventDefault();
    element.addEventListener("pointerdown", down);
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerup", up);
    element.addEventListener("pointercancel", up);
    element.addEventListener("contextmenu", context);
    return () => {
      dragging.current = false;
      element.removeEventListener("pointerdown", down);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerup", up);
      element.removeEventListener("pointercancel", up);
      element.removeEventListener("contextmenu", context);
    };
  }, [enabled, gl]);

  useEffect(() => {
    const wheel = (event: WheelEvent) => {
      if (!enabled) return;
      distance.current = MathUtils.clamp(distance.current + event.deltaY * 0.008, playerConfig.cameraMinDistance, playerConfig.cameraMaxDistance);
    };
    gl.domElement.addEventListener("wheel", wheel, { passive: true });
    return () => gl.domElement.removeEventListener("wheel", wheel);
  }, [enabled, gl]);

  useFrame((_, delta) => {
    if (!enabled) return;
    const actor = player.current;
    if (!actor) return;
    const dt = Math.min(delta, 0.25);
    const p = actor.position as Vector3;
    lookTarget.current.set(p.x, p.y + playerConfig.cameraLookHeight, p.z);
    const horizontal = Math.cos(pitch.current) * distance.current;
    desired.current.set(
      p.x + Math.sin(yaw.current) * horizontal,
      p.y + playerConfig.cameraLookHeight + Math.sin(pitch.current) * distance.current,
      p.z + Math.cos(yaw.current) * horizontal,
    );
    // Pull the camera forward when its desired position would enter a wall, pillar, or altar.
    const dx = desired.current.x - lookTarget.current.x;
    const dz = desired.current.z - lookTarget.current.z;
    let fraction = 1;
    for (let step = 1; step <= 24; step += 1) {
      const t = step / 24;
      if (hall.colliders.some((collider) => overlapsCollider(lookTarget.current.x + dx * t, lookTarget.current.z + dz * t, 0.2, collider))) {
        fraction = Math.max(0.12, t - 0.06);
        break;
      }
    }
    const safeDesired = desired.current.clone().sub(lookTarget.current).multiplyScalar(fraction).add(lookTarget.current);
    camera.position.lerp(safeDesired, 1 - Math.exp(-7 * dt));
    if (ritualView === "fortune") lookTarget.current.set(p.x + 0.2, p.y + 1.46, p.z - 0.76);
    camera.lookAt(lookTarget.current);
  });

  return yaw;
}
