import { IncenseContext } from "@/features/temple/incense/IncenseContext";
import { isHoldingIncense } from "@/features/temple/incense/incenseRitual";
import { useContext, useEffect, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils, type Group } from "three";
import { hall } from "@/game/config/hall";
import { donationStation, fortuneStation, officiantSeat } from "@/game/config/altar";
import { ritualStations, templeSeatLayout } from "@/game/config/seats";
import { playerConfig } from "@/game/config/player";
import { usePlayerControls } from "@/game/controllers/usePlayerControls";
import { useFollowCamera } from "@/game/controllers/useFollowCamera";
import { resolveMovement } from "@/game/systems/collision";
import { calculateMovementDelta } from "@/game/systems/movement";
import type { Interactable, PlayerState, RitualAction, RitualSeatCommand } from "@/game/types/game";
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
  onRitualSeatResult: (kind: RitualSeatCommand["kind"], ritual: RitualAction, success: boolean) => void;
  onNearbyChange: (item: Interactable | null) => void;
  onAltarInteract: () => void;
  onSeatedChange: (seatId: string | null) => void;
}) {
  const { phase: incensePhase } = useContext(IncenseContext);
  const actor = useRef<Group>(null);
  const seats = useRef<MeditationSeat[] | null>(null);
  if (!seats.current) seats.current = createMeditationSeats(templeSeatLayout);
  const controls = usePlayerControls(!locked && !seated, !locked);
  const seatedId = useRef<string | null>(null);
  const ritual = seatedId.current === donationStation.id ? "merit-box" : seatedId.current === fortuneStation.id ? "fortune" : seatedId.current === officiantSeat.id ? "wooden-fish" : null;
  const cameraYaw = useFollowCamera(actor, !locked || ritual !== null, ritual);
  const state = useRef<PlayerState>("idle");
  const facing = useRef<number>(hall.spawn.facing);
  const nearbyPrompt = useRef<string | null>(null);
  const handledPress = useRef(0);
  const body = useRef<Group>(null);
  const seatedFigure = useRef<Group>(null);
  const ritualHands = useRef<Group>(null);
  const handledCommand = useRef(0);
  const donationReturn = useRef<{ position: [number, number, number]; rotation: number } | null>(null);

  useEffect(() => () => {
    const seat = seats.current?.find(candidate => candidate.id === seatedId.current);
    if (seat) releaseSeat(seats.current ?? [], seat.id, playerId);
  }, []);

  useFrame((_, delta) => {
    const group = actor.current;
    if (!group) return;
    const layout = seats.current ?? [];
    const enter = (seatId: string, placement?: RitualSeatCommand["placement"]) => {
      if (seatedId.current) return false;
      const seat = claimSeat(layout, seatId, playerId);
      if (!seat) return false;
      if (seat.ritual === "merit-box") donationReturn.current = { position: [group.position.x, group.position.y, group.position.z], rotation: group.rotation.y };
      const pose = placement ?? seat;
      group.position.set(...pose.position);
      group.rotation.y = pose.rotation;
      facing.current = pose.rotation;
      seatedId.current = seat.id;
      state.current = seat.ritual === "merit-box" ? "idle" : seat.ritual === "fortune" ? "ritual-standing" : "sitting";
      onSeatedChange(seat.id);
      return true;
    };

    const stand = () => {
      const seat = layout.find(candidate => candidate.id === seatedId.current && candidate.occupiedBy === playerId);
      if (!seat) return false;
      if (seat.ritual === "merit-box") {
        const previous = donationReturn.current;
        if (!previous || !releaseSeat(layout, seat.id, playerId)) return false;
        group.position.set(...previous.position);
        group.rotation.y = previous.rotation;
        facing.current = previous.rotation;
        donationReturn.current = null;
        seatedId.current = null;
        state.current = "idle";
        onSeatedChange(null);
        return true;
      }
      // Standing rituals stay at their claimed pose, including the incense placement.
      const position = seat.ritual === "fortune" ? [group.position.x, group.position.z]
        : findStandingPosition(seat, playerConfig.radius, hall.colliders);
      if (!position || !releaseSeat(layout, seat.id, playerId)) return false;
      group.position.set(position[0], 0, position[1]);
      seatedId.current = null;
      state.current = "idle";
      onSeatedChange(null);
      return true;
    };

    const command = ritualSeatCommand.current;
    if (command && command.id !== handledCommand.current) {
      ritualSeatCommand.current = null;
      handledCommand.current = command.id;
      const station = ritualStations[command.ritual];
      const success = command.kind === "sit" ? enter(station.id, command.placement) : seatedId.current === station.id && stand();
      onRitualSeatResult(command.kind, command.ritual, success);
    }

    const nearby = seatedId.current ? null : findInteractable(group.position.x, group.position.y, group.position.z, [altarInteractable, ...getAvailableSeatInteractions(layout)]);
    const prompt = nearby ? `${nearby.id}:${nearby.label}` : null;
    if (prompt !== nearbyPrompt.current) {
      nearbyPrompt.current = prompt;
      onNearbyChange(nearby);
    }
    if (controls.interactionPress.current !== handledPress.current) {
      handledPress.current = controls.interactionPress.current;
      if (!locked && seatedId.current) stand();
      else if (!locked && nearby) {
        if (nearby.type === "altar") onAltarInteract();
        if (nearby.type === "meditation-seat" && !enter(nearby.id)) {
          const target = layout.find(seat => seat.id === nearby.id)?.ritual;
          if (target) onRitualSeatResult("sit", target, false);
        }
      }
    }

    if (ritualHands.current) ritualHands.current.visible = state.current === "ritual-standing" && !isHoldingIncense(incensePhase);
    if (locked || seatedId.current) {
      if (body.current) body.current.visible = state.current === "ritual-standing" || ritual === "merit-box";
      if (seatedFigure.current) seatedFigure.current.visible = state.current === "sitting";
      group.userData.state = state.current;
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
      <group ref={ritualHands} visible={false}>
        {[-1, 1].map(side => (
          <group key={side}>
            <mesh position={[side * 0.19, 0.97, -0.24]} rotation={[Math.PI / 2, 0, side * 0.58]} castShadow>
              <capsuleGeometry args={[0.072, 0.22, 4, 8]} />
              <meshStandardMaterial color="#46675c" roughness={0.76} />
            </mesh>
            <mesh position={[side * 0.07, 1.04, -0.37]} rotation={[0.25, 0, side * 0.15]} castShadow>
              <capsuleGeometry args={[0.042, 0.12, 4, 8]} />
              <meshStandardMaterial color="#d4ad83" roughness={0.8} />
            </mesh>
          </group>
        ))}
      </group>
      <group ref={seatedFigure} visible={false}>
        <mesh name="Player seated body" position={[0, 0.43, 0]} rotation-x={Math.PI / 2} castShadow><capsuleGeometry args={[0.28, 0.38, 5, 10]} /><meshStandardMaterial color="#46675c" roughness={0.76} /></mesh>
        <mesh name="Player seated head" position={[0, 0.78, -0.08]} castShadow><sphereGeometry args={[0.2, 16, 12]} /><meshStandardMaterial color="#d4ad83" roughness={0.8} /></mesh>
      </group>
    </group>
  );
}
