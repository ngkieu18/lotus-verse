import { hall } from "@/game/config/hall";
import { useTempleMaterials } from "@/game/materials/TempleMaterials";
import { DoubleSide, Shape } from "three";

function createGableShape() {
  const shape = new Shape();
  const halfSpan = hall.width / 2 + 0.6;
  const endZ = hall.frontWallZ;
  const slope = 0.286;
  const roofEdgeY = (x: number) => {
    const distanceFromRidge = Math.abs(x);
    const endT = Math.max(0, (Math.abs(endZ) - (hall.length / 2 - 2.2)) / 3.3);
    const cornerT = Math.max(0, (distanceFromRidge - halfSpan + 1.5) / 1.5);
    const smoothEnd = endT * endT * (3 - 2 * endT);
    const smoothCorner = cornerT * cornerT * (3 - 2 * cornerT);
    return 5.38 + (halfSpan - distanceFromRidge) * slope + smoothEnd * 0.22 + smoothCorner * 0.1;
  };

  shape.moveTo(-hall.width / 2, hall.doorHeight);
  shape.lineTo(-hall.width / 2, roofEdgeY(-hall.width / 2));
  for (let x = -hall.width / 2 + 0.5; x <= hall.width / 2; x += 0.5) {
    shape.lineTo(x, roofEdgeY(x));
  }
  shape.lineTo(hall.width / 2, hall.doorHeight);
  shape.closePath();
  return shape;
}

const gableShape = createGableShape();

function Wall({ name, position, size }: {
  name: string;
  position: readonly [number, number, number];
  size: readonly [number, number, number];
}) {
  const materials = useTempleMaterials();
  return <mesh name={name} position={position} castShadow receiveShadow><boxGeometry args={size} /><primitive object={materials.wall} attach="material" /></mesh>;
}

export function HallWalls() {
  const materials = useTempleMaterials();
  return (
    <group>
      <mesh name="Hall floor" position={[0, -0.15, 0]} receiveShadow><boxGeometry args={[hall.width, 0.3, hall.length]} /><primitive object={materials.floor} attach="material" /></mesh>
      {hall.wallSegments.map((wall) => <Wall key={wall.id} name={`Hall wall ${wall.id}`} position={wall.position} size={wall.size} />)}
      <mesh name="Hall front gable" position-z={hall.frontWallZ} castShadow receiveShadow>
        <shapeGeometry args={[gableShape, 2]} />
        <meshStandardMaterial color="#d8c8ac" roughness={0.94} side={DoubleSide} />
      </mesh>
      <mesh name="Hall rear gable" position-z={-hall.frontWallZ} rotation-y={Math.PI} castShadow receiveShadow>
        <shapeGeometry args={[gableShape, 2]} />
        <meshStandardMaterial color="#d8c8ac" roughness={0.94} side={DoubleSide} />
      </mesh>
    </group>
  );
}
