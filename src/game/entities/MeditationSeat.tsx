import { templeSeatLayout } from "@/game/config/seats";
import { useTempleMaterials } from "@/game/materials/TempleMaterials";

export function MeditationSeat({ id, position, occupied, showCushion = true }: { id: string; position: readonly [number, number, number]; occupied: boolean; showCushion?: boolean }) {
  const materials = useTempleMaterials();
  return (
    <group name={`Meditation seat ${id}`} position={position}>
      {showCushion && <mesh name={`Meditation seat ${id} base`} position-y={0.12} receiveShadow><cylinderGeometry args={[0.55, 0.55, 0.22, 16]} /><primitive object={occupied ? materials.occupiedCushionBase : materials.cushionBase} attach="material" /></mesh>}
      {showCushion && <mesh name={`Meditation seat ${id} cushion`} position-y={0.245}><cylinderGeometry args={[0.43, 0.43, 0.035, 16]} /><primitive object={occupied ? materials.occupiedCushionTop : materials.cushionTop} attach="material" /></mesh>}
    </group>
  );
}

export function MeditationSeats({ occupiedSeatIds = [] }: { occupiedSeatIds?: readonly string[] }) {
  const occupied = new Set(occupiedSeatIds);
  return <>{templeSeatLayout.map((seat) => <MeditationSeat key={seat.id} id={seat.id} position={seat.position} occupied={occupied.has(seat.id)} showCushion={seat.id !== "donation-officiant"} />)}</>;
}
