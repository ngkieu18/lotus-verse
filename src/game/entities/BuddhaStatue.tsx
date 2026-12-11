"use client";

import { Component, Suspense, useEffect, useMemo, type ReactNode } from "react";
import { useGLTF } from "@react-three/drei";
import { Box3, Mesh, MeshStandardMaterial, Vector3 } from "three";
import { altarDisplay } from "@/game/config/altar";

function PlaceholderStatue() {
  const fallbackBronze = useMemo(() => new MeshStandardMaterial({
    color: altarDisplay.buddha.bronze.color,
    metalness: altarDisplay.buddha.bronze.metalness,
    roughness: altarDisplay.buddha.bronze.roughness,
  }), []);
  return (
    <group name="Buddha statue fallback">
      <mesh name="Buddha fallback pedestal" position={[0, 0.28, 0]} castShadow material={fallbackBronze}>
        <cylinderGeometry args={[0.28, 0.4, 0.56, 8]} />
      </mesh>
      <mesh name="Buddha fallback figure" position={[0, 0.66, 0]} castShadow material={fallbackBronze}>
        <sphereGeometry args={[0.2, 16, 12]} />
      </mesh>
    </group>
  );
}

function LoadedBuddha() {
  const { scene } = useGLTF(altarDisplay.buddha.asset);
  const antiqueBronze = useMemo(() => new MeshStandardMaterial({
    color: altarDisplay.buddha.bronze.color,
    metalness: altarDisplay.buddha.bronze.metalness,
    roughness: altarDisplay.buddha.bronze.roughness,
  }), []);
  useEffect(() => () => antiqueBronze.dispose(), [antiqueBronze]);
  const clone = useMemo(() => {
    const model = scene.clone(true);
    let meshIndex = 0;
    model.traverse((object) => {
      if (object instanceof Mesh) {
        meshIndex += 1;
        object.name = object.name ? `Buddha statue / ${object.name}` : `Buddha statue mesh ${meshIndex}`;
        object.material = antiqueBronze;
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });
    return model;
  }, [scene, antiqueBronze]);
  const fit = useMemo(() => {
    clone.updateMatrixWorld(true);
    const bounds = new Box3().setFromObject(clone);
    const size = bounds.getSize(new Vector3());
    const center = bounds.getCenter(new Vector3());
    const scale = Math.min(
      altarDisplay.buddha.targetHeight / size.y,
      altarDisplay.buddha.maxFootprint[0] / size.x,
      altarDisplay.buddha.maxFootprint[1] / size.z,
    );
    return { scale, center, minY: bounds.min.y };
  }, [clone]);

  return (
    <primitive
      object={clone}
      name="Buddha statue GLB model"
      scale={fit.scale}
      position={[-fit.center.x * fit.scale, -fit.minY * fit.scale, -fit.center.z * fit.scale]}
    />
  );
}

class ModelErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.warn("LotusVerse Buddha prototype could not be loaded; showing fallback placeholder.", error);
  }

  render() {
    return this.state.failed ? <PlaceholderStatue /> : this.props.children;
  }
}

export function BuddhaStatue() {
  return (
    <group name="Buddha statue" position={altarDisplay.buddha.position} rotation={[0, altarDisplay.buddha.rotationY, 0]}>
      <ModelErrorBoundary>
        <Suspense fallback={<PlaceholderStatue />}>
          <LoadedBuddha />
        </Suspense>
      </ModelErrorBoundary>
    </group>
  );
}
