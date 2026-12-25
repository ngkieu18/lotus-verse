import { useLayoutEffect, useRef } from 'react';
import { Box3, type Group } from 'three';
import { useFrame } from '@react-three/fiber';
import { altarDisplay } from '@/game/config/altar';
import { RitualModel } from './RitualModels';
import { advanceMalletStrike } from './woodenFishMotion';

export function WoodenFishMallet({ strikeCount = 0, onContact }: { strikeCount?: number; onContact?: (strikeCount: number) => void }) {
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
    // Finish the return swing before accepting the next requested strike.
    if (strikeCount !== lastStrike.current && progress.current >= 1) {
      lastStrike.current = strikeCount;
      progress.current = 0;
    }
    if (progress.current >= 1) return;
    const motion = advanceMalletStrike(progress.current, delta);
    progress.current = motion.progress;
    const { swing, contact } = motion;
    mallet.position.set(fish.position[0] - fish.mallet.swing.reach * swing, restY.current + fish.mallet.swing.lift * swing, fish.position[2]);
    mallet.rotation.z = fish.rotation[2] + fish.mallet.swing.turn * swing;
    if (contact) onContact?.(lastStrike.current);
  });

  return (
    <group ref={group} position={fish.position} rotation={fish.rotation}>
      <RitualModel model="woodenFishMallet" config={fish.mallet} />
    </group>
  );
}
