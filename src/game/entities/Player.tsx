import { useEffect, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils, type Group } from "three";
import { hall } from "@/game/config/hall";
import { officiantSeat } from "@/game/config/altar";
import { templeSeatLayout } from "@/game/config/seats";
import { playerConfig } from "@/game/config/player";
import { usePlayerControls } from "@/game/controllers/usePlayerControls";
import { useFollowCamera } from "@/game/controllers/useFollowCamera";
import { resolveMovement } from "@/game/systems/collision";
import { calculateMovementDelta } from "@/game/systems/movement";
import type { Interactable, PlayerState, RitualSeatCommand } from "@/game/types/game";
import { findInteractable } from "@/game/systems/interaction";
import { claimSeat, createMeditationSeats, findStandingPosition, getAvailableSeatInteractions, releaseSeat } from "@/game/systems/seating";
import type { MeditationSeat } from "@/game/types/game";

const altarInteractable: Interactable = {
  id: "main-altar",
  type: "altar",
  label: "Hành lễ tại bàn Tam Bảo",
  position: hall.interactionZone.center,
  zone: hall.interactionZone,
  range: 2.6,
  enabled: true,
};

const playerId = "local-player";

export function Player({ locked, seated, ritualSeatCommand, onRitualSeatResult, onNearbyChange, onAltarInteract, onSeatedChange }: {
  locked: boolean;
  seated: boolean;
  ritualSeatCommand: RefObject<RitualSeatCommand | null>;
  onRitualSeatResult: (kind: RitualSeatCommand["kind"], success: boolean) => void;
  onNearbyChange: (item: Interactable | null) => void;
  onAltarInteract: () => void;
  onSeatedChange: (seatId: string | null) => void;
}) {
  const actor = useRef<Group>(null);
  const seats = useRef<MeditationSeat[] | null>(null);
  if (!seats.current) seats.current = createMeditationSeats(templeSeatLayout);
  const controls = usePlayerControls(!locked && !seated, !locked);
  const seatedId = useRef<string | null>(null);
  const cameraYaw = useFollowCamera(actor, !locked || seatedId.current === officiantSeat.id, seatedId.current === officiantSeat.id);
  const state = useRef<PlayerState>("idle");
  const facing = useRef<number>(hall.spawn.facing);
  const nearbyId = useRef<string | null>(null);
  const handledPress = useRef(0);
  const body = useRef<Group>(null);
  const seatedFigure = useRef<Group>(null);
  const handledCommand = useRef(0);

  useEffect(() => () => {
    const seat = seats.current?.find(candidate => candidate.id === seatedId.current);
    if (seat) releaseSeat(seats.current ?? [], seat.id, playerId);
  }, []);

  useFrame((_, delta) => {
    const group = actor.current;
    if (!group) return;
    const command = ritualSeatCommand.current;
    if (command && command.id !== handledCommand.current) {
      handledCommand.current = command.id;
      if (command.kind === "sit") {
        const seat = state.current === "idle" || state.current === "walking" || state.current === "running"
          ? claimSeat(seats.current ?? [], officiantSeat.id, playerId) : null;
        let seatedSuccessfully = false;
        if (seat) {
          const previousPosition = group.position.clone();
          const previousRotation = group.rotation.y;
          const previousState = state.current;
          try {
            group.position.set(...seat.position);
            group.rotation.y = seat.rotation;
            facing.current = seat.rotation;
            seatedId.current = seat.id;
            state.current = "sitting";
            onSeatedChange(seat.id);
            seatedSuccessfully = true;
          } catch {
            releaseSeat(seats.current ?? [], seat.id, playerId);
            group.position.copy(previousPosition);
            group.rotation.y = previousRotation;
            facing.current = previousRotation;
            seatedId.current = null;
            state.current = previousState;
          }
        }
        onRitualSeatResult("sit", seatedSuccessfully);
      } else {
        const seat = seats.current?.find(candidate => candidate.id === officiantSeat.id && candidate.occupiedBy === playerId);
        const standing = seat && findStandingPosition(seat, playerConfig.radius, hall.colliders);
        const released = Boolean(seat && standing && releaseSeat(seats.current ?? [], seat.id, playerId));
        if (released && standing) {
          group.position.set(standing[0], 0, standing[1]);
          seatedId.current = null;
          state.current = "idle";
          onSeatedChange(null);
        }
        onRitualSeatResult("stand", released);
      }
    }
    const availableSeats = getAvailableSeatInteractions(seats.current ?? []);
    const nearby = state.current === "sitting" ? null : findInteractable(group.position.x, group.position.y, group.position.z, [altarInteractable, ...availableSeats]);
    if (nearby?.id !== nearbyId.current) {
      nearbyId.current = nearby?.id ?? null;
      onNearbyChange(nearby);
    }
    if (controls.interactionPress.current !== handledPress.current) {
      handledPress.current = controls.interactionPress.current;
      if (!locked && state.current === "sitting" && seatedId.current) {
        const seat = seats.current?.find((candidate) => candidate.id === seatedId.current);
        const standPosition = seat && findStandingPosition(seat, playerConfig.radius, hall.colliders);
        if (seat && standPosition && releaseSeat(seats.current ?? [], seat.id, playerId)) {
          group.position.set(standPosition[0], 0, standPosition[1]);
          seatedId.current = null;
          state.current = "idle";
          onSeatedChange(null);
        }
      } else if (!locked && state.current !== "sitting" && nearby?.enabled) {
        if (nearby.type === "altar") onAltarInteract();
        if (nearby.type === "meditation-seat") {
          const seat = claimSeat(seats.current ?? [], nearby.id, playerId);
          if (seat) {
            group.position.set(seat.position[0], seat.position[1], seat.position[2]);
            facing.current = seat.rotation;
            group.rotation.y = seat.rotation;
            seatedId.current = seat.id;
            state.current = "sitting";
            onSeatedChange(seat.id);
          } else if (nearby.id === officiantSeat.id) {
            onRitualSeatResult("sit", false);
          }
        }
      }
    }
    if (locked || state.current === "sitting") {
      if (body.current) body.current.visible = false;
      if (seatedFigure.current) seatedFigure.current.visible = state.current === "sitting";
      if (group) group.userData.state = state.current;
      return;
    }
    if (body.current) body.current.visible = true;
    if (seatedFigure.current) seatedFigure.current.visible = false;
    const dt = Math.min(delta, 0.25);
    const pressed = controls.keys.current;
    const forward = Number(pressed.has("KeyW") || pressed.has("ArrowUp")) - Number(pressed.has("KeyS") || pressed.has("ArrowDown"));
    const strafe = Number(pressed.has("KeyD") || pressed.has("ArrowRight")) - Number(pressed.has("KeyA") || pressed.has("ArrowLeft"));
    const moving = forward !== 0 || strafe !== 0;
    const yaw = cameraYaw.current;
    const speed = pressed.has("ShiftLeft") || pressed.has("ShiftRight") ? playerConfig.runSpeed : playerConfig.walkSpeed;
    const movementDelta = calculateMovementDelta(forward, strafe, yaw, speed, dt);
    const next = resolveMovement(group.position.x, group.position.z, movementDelta.x, movementDelta.z, playerConfig.radius, hall.colliders);
    // Keep the player inside the current hall while leaving the doorway physically open for the courtyard step.
    group.position.set(MathUtils.clamp(next.x, -7.45, 7.45), 0, MathUtils.clamp(next.z, -11.45, 11.25));

    if (moving) {
      facing.current = Math.atan2(-movementDelta.x, -movementDelta.z);
      state.current = pressed.has("ShiftLeft") || pressed.has("ShiftRight") ? "running" : "walking";
      group.rotation.y = MathUtils.damp(group.rotation.y, facing.current, 12, dt);
    } else state.current = "idle";
    group.userData.state = state.current;
  });

  return (
    <group ref={actor} name="player-actor" position={[hall.spawn.x, hall.spawn.y, hall.spawn.z]} rotation-y={hall.spawn.facing}>
      {/* Faceless low-poly blockout, 1.7 m total height, front faces local -Z. */}
      <group ref={body}>
        <mesh name="Player torso" position={[0, 0.55, 0]} castShadow><capsuleGeometry args={[0.31, 0.58, 5, 10]} /><meshStandardMaterial color="#46675c" roughness={0.76} /></mesh>
        <mesh name="Player head" position={[0, 1.48, 0]} castShadow><sphereGeometry args={[0.22, 16, 12]} /><meshStandardMaterial color="#d4ad83" roughness={0.8} /></mesh>
        <mesh name="Player facing marker" position={[0, 1.47, -0.205]}><sphereGeometry args={[0.035, 8, 8]} /><meshStandardMaterial color="#29221c" /></mesh>
      </group>
      <group ref={seatedFigure} visible={false}>
        <mesh name="Player seated body" position={[0, 0.43, 0]} rotation-x={Math.PI / 2} castShadow><capsuleGeometry args={[0.28, 0.38, 5, 10]} /><meshStandardMaterial color="#46675c" roughness={0.76} /></mesh>
        <mesh name="Player seated head" position={[0, 0.78, -0.08]} castShadow><sphereGeometry args={[0.2, 16, 12]} /><meshStandardMaterial color="#d4ad83" roughness={0.8} /></mesh>
      </group>
    </group>
  );
}
