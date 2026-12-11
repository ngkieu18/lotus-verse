import { Vector2 } from "three";
import { altarDisplay } from "@/game/config/altar";
import { useTempleMaterials } from "@/game/materials/TempleMaterials";

const holderProfile = [
  new Vector2(0, 0.02),
  new Vector2(0.16, 0.02),
  new Vector2(0.18, 0.04),
  new Vector2(0.18, 0.08),
  new Vector2(0.18, 0.32),
  new Vector2(0.2, 0.36),
  new Vector2(0.2, 0.4),
  new Vector2(0.17, 0.42),
  new Vector2(0.15, 0.39),
  new Vector2(0.15, 0.1),
  new Vector2(0, 0.1),
];

export function FortuneSticks() {
  const materials = useTempleMaterials();
  const config = altarDisplay.ritualProps.fortuneSticks;

  return (
    <group name={config.id} position={config.position} rotation={config.rotation} userData={{ ritualPropId: config.id }}>
      <mesh name={`${config.id}-holder`} material={materials.wood} castShadow receiveShadow>
        <latheGeometry args={[holderProfile, 14]} />
      </mesh>
      <mesh name={`${config.id}-inner`} position={[0, 0.105, 0]} material={materials.darkDetail}>
        <cylinderGeometry args={[0.148, 0.148, 0.012, 12]} />
      </mesh>
      {[0.055, 0.38, 0.405].map((y) => (
        <mesh key={y} name={`${config.id}-bronze-band-${y}`} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.bronze}>
          <torusGeometry args={[y === 0.405 ? 0.185 : 0.18, 0.012, 5, 14]} />
        </mesh>
      ))}
      <mesh name={`${config.id}-rim`} position={[0, 0.412, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.bronze}>
        <torusGeometry args={[0.176, 0.014, 5, 14]} />
      </mesh>
      {Array.from({ length: config.stickCount }, (_, index) => {
        const angle = (index / config.stickCount) * Math.PI * 2;
        return (
          <mesh
            key={index}
            name={`${config.id}-stick-${index + 1}`}
            position={[Math.cos(angle) * 0.075, 0.49 + (index % 2) * 0.02, Math.sin(angle) * 0.075]}
            rotation={[Math.sin(angle) * 0.1, 0, Math.cos(angle) * 0.1]}
            material={materials.bamboo}
            userData={{ ritualPropId: `${config.id}-stick-${index + 1}` }}
          >
            <cylinderGeometry args={[0.012, 0.017, 0.5, 6]} />
          </mesh>
        );
      })}
    </group>
  );
}
