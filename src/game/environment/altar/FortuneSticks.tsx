import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CanvasTexture, MathUtils, SRGBColorSpace, Vector2, type Group, type MeshBasicMaterial } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { fortuneSticks } from "@/features/temple/fortune/fortuneData";
import { fortuneTiming, getFortunePhase, rattleBeats, shakePeriod, type FortuneScene } from "@/features/temple/fortune/fortuneRitual";
import { altarDisplay } from "@/game/config/altar";
import { useTempleMaterials } from "@/game/materials/TempleMaterials";
import { fortuneProps, releasedStickPose } from "./fortuneStickMotion";

const config = altarDisplay.ritualProps.fortuneSticks;
const { rimHeight, tubeLift, stickLength, trayX, trayZ, traySurface } = fortuneProps;
const holderProfile = [
  [0, 0.008], [0.139, 0.008], [0.149, 0.019], [0.149, 0.037],
  [0.141, 0.048], [0.132, 0.065], [0.129, 0.115], [0.134, 0.25],
  [0.144, 0.343], [0.151, 0.366], [0.151, 0.382], [0.143, rimHeight],
  [0.123, rimHeight], [0.115, 0.381], [0.116, 0.343], [0.108, 0.24],
  [0.104, 0.095], [0.102, 0.075], [0.091, 0.061], [0, 0.061],
].map(([radius, y]) => new Vector2(radius, y));

const pockets = fortuneSticks.slice(0, config.stickCount).map((fortune, i, figures) => {
  const angle = (i / figures.length) * Math.PI * 2;
  return { number: fortune.number, x: 0.065 * Math.sin(angle), z: 0.065 * Math.cos(angle), y: 0.274 + (i % 3) * 0.009 };
});

const ease = (value: number) => MathUtils.smoothstep(value, 0, 1);

function BambooStick({ number, body }: { number: number; body: RoundedBoxGeometry }) {
  const { bamboo, cinnabar } = useTempleMaterials();
  const numberMaterial = useRef<MeshBasicMaterial>(null);

  useEffect(() => {
    const material = numberMaterial.current;
    const canvas = document.createElement("canvas");
    canvas.width = 96;
    canvas.height = 128;
    const ink = canvas.getContext("2d");
    if (!material || !ink) return;
    ink.fillStyle = "#5e241b";
    ink.textAlign = "center";
    ink.textBaseline = "middle";
    ink.font = "bold 65px Georgia, serif";
    ink.fillText(String(number).padStart(2, "0"), 48, 64, 90);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    material.map = texture;
    material.needsUpdate = true;
    return () => { material.map = null; texture.dispose(); };
  }, [number]);

  return (
    <group name={`fortune-stick-${number}`}>
      <mesh geometry={body} material={bamboo} castShadow />
      <mesh position={[0, 0.152, 0]} material={cinnabar}>
        <boxGeometry args={[0.027, 0.009, 0.0125]} />
      </mesh>
      <mesh position={[0, 0.126, 0.0062]}>
        <planeGeometry args={[0.027, 0.037]} />
        <meshBasicMaterial ref={numberMaterial} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

export function FortuneSticks({ scene }: { scene?: FortuneScene }) {
  const { wood, bronze, cinnabar, darkDetail } = useTempleMaterials();
  const tube = useRef<Group>(null);
  const released = useRef<Group>(null);
  const bundled = useRef<(Group | null)[]>([]);
  const strip = useMemo(() => new RoundedBoxGeometry(0.029, stickLength, 0.012, 2, 0.005), []);
  useEffect(() => () => strip.dispose(), [strip]);
  const lastRound = useRef(scene?.round);
  const elapsed = useRef(0);
  const selected = scene?.round?.fortune.number;
  const pocket = selected === undefined ? -1 : (selected - 1) % pockets.length;

  useFrame((_, delta) => {
    const holder = tube.current;
    const loose = released.current;
    if (!holder || !loose) return;
    const round = scene?.round;
    if (round !== lastRound.current) {
      elapsed.current = 0;
      lastRound.current = round;
    }
    if (round && elapsed.current >= fortuneTiming.complete) return;
    const previous = elapsed.current;
    const time = round ? Math.min(fortuneTiming.complete, previous + Math.min(delta, 0.05)) : 0;
    elapsed.current = time;
    const phase = getFortunePhase(round ? time : null);
    const shakeTime = time - fortuneTiming.shake;
    const rocking = phase === "shaking"
      ? Math.sin(2 * Math.PI * shakeTime / shakePeriod) * ease(shakeTime / 0.14) * ease((fortuneTiming.fall - time) / 0.18)
      : 0;
    const lift = round ? tubeLift * ease(time / fortuneTiming.shake) * (1 - ease((time - fortuneTiming.land) / 0.22)) : 0;
    holder.position.set(0, lift, 0);
    holder.rotation.set(0.08 * rocking, 0, 0.16 * rocking);

    const extracting = Boolean(round && time >= fortuneTiming.fall);
    pockets.forEach(({ x, y, z }, i) => {
      const stick = bundled.current[i];
      if (!stick) return;
      stick.visible = !extracting || i !== pocket;
      stick.position.set(x - rocking * 0.009, y + Math.abs(rocking) * (0.009 + i % 3 * 0.003), z);
      stick.rotation.set(rocking * 0.025, 0, -rocking * 0.034);
    });

    loose.visible = extracting;
    if (extracting && pocket >= 0) {
      // Lift axially through the open rim, then turn above the tray before lowering.
      const pose = releasedStickPose(time, pockets[pocket]);
      loose.position.set(pose.x, pose.y, pose.z);
      loose.rotation.set(pose.rotation, 0, pose.rotation);
    }

    if (round) {
      if (rattleBeats.some(beat => previous < beat && time >= beat)) scene?.onImpact(false);
      if (previous < fortuneTiming.land && time >= fortuneTiming.land) scene?.onImpact(true);
      if (phase !== getFortunePhase(previous)) scene?.onPhase(phase);
    }
  });

  return (
    <group name={config.id} position={config.position}>
      <group ref={tube}>
        <mesh material={wood} castShadow receiveShadow>
          <latheGeometry args={[holderProfile, 40]} />
        </mesh>
        <mesh position={[0, 0.062, 0]} material={darkDetail} receiveShadow>
          <cylinderGeometry args={[0.1, 0.1, 0.01, 32]} />
        </mesh>
        {[{ y: 0.043, r: 0.142 }, { y: 0.352, r: 0.145 }, { y: 0.371, r: 0.149 }].map(({ y, r }) => (
          <mesh key={y} position={[0, y, 0]} rotation-x={Math.PI / 2} material={bronze}>
            <torusGeometry args={[r, 0.0035, 6, 40]} />
          </mesh>
        ))}
        <mesh position={[0, 0.331, 0]} rotation-x={Math.PI / 2} material={cinnabar}>
          <torusGeometry args={[0.143, 0.006, 8, 40]} />
        </mesh>
        {[-1, 1].flatMap(side => [0, 1, 2].map(tier => (
          <mesh key={`${side}-${tier}`} position={[side * 0.024, 0.183 + tier * 0.028, 0.132 + tier * 0.001]}
            rotation={[0, side * 0.17, side * (0.46 + tier * 0.16)]} material={bronze} scale={[0.006, 0.026, 0.003]}>
            <sphereGeometry args={[1, 10, 6]} />
          </mesh>
        )))}
        {pockets.map(({ number, x, y, z }, i) => (
          <group key={number} ref={node => { bundled.current[i] = node; }} position={[x, y, z]}>
            <BambooStick number={i === pocket ? selected ?? number : number} body={strip} />
          </group>
        ))}
      </group>
      <group position={[trayX, 0, trayZ]} name="fortune-stick-tray">
        <mesh material={wood} position={[0, 0.0115, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.42, traySurface, 0.15]} />
        </mesh>
        {[-1, 1].map(side => (
          <group key={side}>
            <mesh position={[0, 0.026, 0.071 * side]} material={darkDetail}>
              <boxGeometry args={[0.42, 0.025, 0.012]} />
            </mesh>
            <mesh position={[0.203 * side, 0.026, 0]} material={darkDetail}>
              <boxGeometry args={[0.014, 0.025, 0.134]} />
            </mesh>
          </group>
        ))}
      </group>
      <group ref={released} visible={false}>
        {selected !== undefined && <BambooStick number={selected} body={strip} />}
      </group>
    </group>
  );
}
