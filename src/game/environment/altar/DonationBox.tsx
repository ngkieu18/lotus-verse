import { altarDisplay } from "@/game/config/altar";
import { useTempleMaterials } from "@/game/materials/TempleMaterials";

export function DonationBox() {
  const materials = useTempleMaterials();
  const config = altarDisplay.ritualProps.donationBox;
  const [width, height, depth] = config.size;
  const bodyHeight = height * 0.84;
  const bodyCenterY = height * 0.48;
  const lidHeight = 0.1;
  const lidCenterY = bodyCenterY + bodyHeight / 2 + lidHeight / 2 - 0.015;

  return (
    <group name={config.id} position={config.position} rotation={config.rotation} userData={{ ritualPropId: config.id }}>
      {[-1, 1].flatMap((xSide) => [-1, 1].map((zSide) => (
        <mesh key={`${xSide}-${zSide}`} name={`${config.id}-foot-${xSide}-${zSide}`} position={[xSide * width * 0.34, 0.065, zSide * depth * 0.31]} material={materials.wood} castShadow>
          <boxGeometry args={[0.13, 0.13, 0.13]} />
        </mesh>
      )))}
      <mesh name={`${config.id}-body`} position={[0, bodyCenterY, 0]} material={materials.wood} castShadow receiveShadow>
        <boxGeometry args={[width * 0.9, bodyHeight, depth * 0.88]} />
      </mesh>
      <mesh name={`${config.id}-lid`} position={[0, lidCenterY, 0]} material={materials.cinnabar} castShadow>
        <boxGeometry args={[width, lidHeight, depth]} />
      </mesh>
      <mesh name={`${config.id}-front-panel`} position={[0, bodyCenterY, depth * 0.445]} material={materials.cinnabar}>
        <boxGeometry args={[width * 0.62, bodyHeight * 0.62, 0.018]} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} name={`${config.id}-panel-rail-${side}`} position={[side * width * 0.32, bodyCenterY, depth * 0.46]} material={materials.bronze}>
          <boxGeometry args={[0.025, bodyHeight * 0.7, 0.025]} />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <mesh key={side} name={`${config.id}-panel-rail-horizontal-${side}`} position={[0, bodyCenterY + side * bodyHeight * 0.34, depth * 0.46]} material={materials.bronze}>
          <boxGeometry args={[width * 0.66, 0.025, 0.025]} />
        </mesh>
      ))}
      <mesh name={`${config.id}-coin-slot`} position={[0, lidCenterY + lidHeight / 2 + 0.004, 0]} material={materials.darkDetail}>
        <boxGeometry args={[width * 0.32, 0.008, 0.035]} />
      </mesh>
    </group>
  );
}
