import { isHoldingIncense } from "@/features/temple/incense/incenseRitual";
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Texture, MeshStandardMaterial, type Material } from 'three';
import { altarDisplay } from '@/game/config/altar';
import { buildModels } from './prepareRitualModels';
import { createRitualMaterials } from './ritualMaterials';

import { IncenseContext } from '@/features/temple/incense/IncenseContext';

type Models = ReturnType<typeof buildModels>;
const Context = createContext<Models | null>(null);

export function RitualModelProvider({ children }: { children: ReactNode }) {
  const [models, setModels] = useState<Models | null>(null);
  useEffect(() => {
    let active = true;
    let dispose: (() => void) | undefined;
    // Skip the discarded setup during React's development mount rehearsal.
    queueMicrotask(() => {
      if (!active) return;
      const materials = createRitualMaterials();
      const collection = buildModels(materials, altarDisplay.ritualProps);
      setModels(collection);
      const owned = new Set<Material>(Object.values(materials));
      const textures = new Set<Texture>();
      const geometries = Object.values(collection).flat().map(part => part.geometry);
      for (const parts of Object.values(collection)) {
        for (const { material } of parts) owned.add(material);
      }
      for (const material of owned) {
        for (const value of Object.values(material)) if (value instanceof Texture) textures.add(value);
      }
      dispose = () => {
        geometries.forEach(geometry => geometry.dispose());
        owned.forEach(material => material.dispose());
        textures.forEach(texture => texture.dispose());
      };
    });
    return () => {
      active = false;
      dispose?.();
    };
  }, []);
  return <Context.Provider value={models}>{children}</Context.Provider>;
}

type Placement = { id: string; position: readonly [number, number, number]; rotation: readonly [number, number, number] };
export function RitualModel({ model, config }: { model: keyof Models; config: Placement }) {
  const models = useContext(Context);
  const { phase } = useContext(IncenseContext);
  useEffect(() => {
    if (model !== "incenseBurner" || !models) return;
    const hideBurnerSticks = isHoldingIncense(phase);
    const lit = phase === "lit";

    for (const { material } of models.incenseBurner) {
      if (
        material.name === "incense-stem" ||
        material.name === "incense-coat" ||
        material.name === "incense-ember" ||
        material.name === "incense-tip-ash"
      ) {
        material.visible = !hideBurnerSticks;
      }
      if (material.name === "incense-ember" && material instanceof MeshStandardMaterial) {
        material.emissiveIntensity = lit ? 1.5 : 0;
        material.color.set(lit ? "#ff551a" : "#594b41");
      }
    }
  }, [phase, model, models]);
  if (!models) return null;
  return <group name={config.id} userData={{ ritualPropId: config.id }} position={config.position} rotation={config.rotation} dispose={null}>
    {models[model].map(({ geometry, material }) => (
      <mesh key={material.uuid} geometry={geometry} material={material} castShadow receiveShadow />
    ))}
  </group>;
}

// The same fit used by the batched burner keeps smoke and planted sticks aligned.
export function useIncenseModelFit() {
  return useContext(Context)?.incenseBurner[0]?.fit ?? null;
}
