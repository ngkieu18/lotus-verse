"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { DataTexture, DoubleSide, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace, Texture, TextureLoader, type WebGLRenderer } from "three";
import { useThree } from "@react-three/fiber";
import { altarDisplay } from "@/game/config/altar";

type Maps = {
  woodColor: Texture | null;
  woodRoughness: Texture | null;
};

type TempleMaterialSet = {
  floor: MeshStandardMaterial;
  wall: MeshStandardMaterial;
  roof: MeshStandardMaterial;
  wood: MeshStandardMaterial;
  bronze: MeshStandardMaterial;
  cinnabar: MeshStandardMaterial;
  bamboo: MeshStandardMaterial;
  darkDetail: MeshStandardMaterial;
  cushionBase: MeshStandardMaterial;
  cushionTop: MeshStandardMaterial;
  occupiedCushionBase: MeshStandardMaterial;
  occupiedCushionTop: MeshStandardMaterial;
};

const MaterialContext = createContext<TempleMaterialSet | null>(null);

const textureSources = {
  woodColor: "/assets/textures/wood_planks_diff_1k.jpg",
  woodRoughness: "/assets/textures/wood_planks_rough_1k.jpg",
} as const;

function createFloorTileTexture() {
  const size = 256;
  const tileSize = 32;
  const grout = 2;
  const colors = [
    [164, 112, 82],
    [171, 119, 88],
    [158, 106, 78],
    [167, 115, 84],
  ] as const;
  const data = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const localX = x % tileSize;
      const localY = y % tileSize;
      const isGrout = localX < grout || localY < grout;
      const tileIndex = (Math.floor(x / tileSize) + Math.floor(y / tileSize) * 3) % colors.length;
      const color = isGrout ? [112, 91, 72] : colors[tileIndex];
      const pixel = (y * size + x) * 4;
      data[pixel] = color[0];
      data[pixel + 1] = color[1];
      data[pixel + 2] = color[2];
      data[pixel + 3] = 255;
    }
  }

  const texture = new DataTexture(data, size, size);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(4, 6);
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

function prepareTexture(texture: Texture | null, renderer: WebGLRenderer, repeat: readonly [number, number], isColor: boolean) {
  if (!texture) return;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(repeat[0], repeat[1]);
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  if (isColor) texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
}

export function TempleMaterialProvider({ children }: { children: ReactNode }) {
  const renderer = useThree((state) => state.gl);
  const [maps, setMaps] = useState<Maps>({
    woodColor: null,
    woodRoughness: null,
  });

  useEffect(() => {
    const loader = new TextureLoader();
    let active = true;
    let loadedMaps: Maps | null = null;

    void Promise.all(Object.entries(textureSources).map(async ([key, url]) => {
      try {
        return [key, await loader.loadAsync(url)] as const;
      } catch (error) {
        console.warn(`LotusVerse texture unavailable (${url}); using fallback material.`, error);
        return [key, null] as const;
      }
    })).then((entries) => {
      const result = Object.fromEntries(entries) as Maps;
      if (!active) {
        Object.values(result).forEach((texture) => texture?.dispose());
        return;
      }

      prepareTexture(result.woodColor, renderer, [2, 2], true);
      prepareTexture(result.woodRoughness, renderer, [2, 2], false);
      loadedMaps = result;
      setMaps(result);
    });

    return () => {
      active = false;
      Object.values(loadedMaps ?? {}).forEach((texture) => texture?.dispose());
    };
  }, [renderer]);

  const materials = useMemo<TempleMaterialSet>(() => {
    const floorMap = createFloorTileTexture();
    const result: TempleMaterialSet = {
      floor: new MeshStandardMaterial({ map: floorMap, color: "#f0d5b8", roughness: 0.96 }),
      wall: new MeshStandardMaterial({ color: "#d8c8ac", roughness: 0.94 }),
      roof: new MeshStandardMaterial({ color: "#a64f36", roughness: 0.91, side: DoubleSide }),
      wood: new MeshStandardMaterial({ map: maps.woodColor, roughnessMap: maps.woodRoughness, color: "#87583d", roughness: 0.88 }),
      bronze: new MeshStandardMaterial({ color: altarDisplay.colors.bronze, metalness: 0.68, roughness: 0.48 }),
      cinnabar: new MeshStandardMaterial({ color: altarDisplay.colors.cinnabar, roughness: 0.72 }),
      bamboo: new MeshStandardMaterial({ color: "#c5a36b", roughness: 0.82 }),
      darkDetail: new MeshStandardMaterial({ color: "#35251d", roughness: 0.92 }),
      cushionBase: new MeshStandardMaterial({ color: "#713c32", roughness: 0.98 }),
      cushionTop: new MeshStandardMaterial({ color: "#b96849", roughness: 0.98 }),
      occupiedCushionBase: new MeshStandardMaterial({ color: "#59413b", roughness: 0.98 }),
      occupiedCushionTop: new MeshStandardMaterial({ color: "#8a6559", roughness: 0.98 }),
    };
    return result;
  }, [maps]);

  useEffect(() => () => {
    Object.values(materials).forEach((material) => {
      const materialMaps = [material.map, material.roughnessMap];
      material.dispose();
      materialMaps.forEach((texture) => {
        if (texture?.image && texture instanceof DataTexture) texture.dispose();
      });
    });
  }, [materials]);

  return <MaterialContext.Provider value={materials}>{children}</MaterialContext.Provider>;
}

export function useTempleMaterials() {
  const materials = useContext(MaterialContext);
  if (!materials) throw new Error("useTempleMaterials must be used inside TempleMaterialProvider");
  return materials;
}
