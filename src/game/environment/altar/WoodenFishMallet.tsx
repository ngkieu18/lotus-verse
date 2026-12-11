import { useLayoutEffect, useRef } from 'react';
import { Box3, type Group } from 'three';
import { useFrame } from '@react-three/fiber';
import { altarDisplay } from '@/game/config/altar';
import { RitualModel } from './RitualModels';

export function WoodenFishMallet({ strikeCount = 0 }: { strikeCount?: number }) {
  const fish = altarDisplay.ritualProps.woodenFish;
  const group = useRef<Group>(null);
  const restY = useRef<number | null>(null);
  const lastStrike = useRef(strikeCount);
  const progress = useRef(1);

  useLayoutEffect(() => {
    const mallet = group.current;
    if (restY.current !== null) return;
    if (!mallet?.children.length) return;
    mallet.updateWorldMatrix(true, true);
    const bounds = new Box3().setFromObject(mallet, true);
    if (bounds.isEmpty()) return;
    mallet.position.y += 0.002 - bounds.min.y;
    restY.current = mallet.position.y;
    mallet.updateWorldMatrix(true, true);
  });

  useFrame((_, delta) => {
    const mallet = group.current;
    if (!mallet || restY.current === null) return;
    if (strikeCount !== lastStrike.current) {
      lastStrike.current = strikeCount;
      progress.current = 0;
    }
    if (progress.current >= 1) return;
    progress.current = Math.min(1, progress.current + Math.min(delta, 0.1) / 0.3);
    const swing = Math.sin(Math.PI * progress.current);
    mallet.position.set(fish.position[0] - fish.mallet.swing.reach * swing, restY.current + fish.mallet.swing.lift * swing, fish.position[2]);
    mallet.rotation.z = fish.rotation[2] + fish.mallet.swing.turn * swing;
  });

  return (
    <group ref={group} position={fish.position} rotation={fish.rotation}>
      <RitualModel model="woodenFishMallet" config={fish.mallet} />
    </group>
  );
}
