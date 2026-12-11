export function Lighting() {
  return (
    <>
      <ambientLight color="#f8ebd5" intensity={0.78} />
      <hemisphereLight args={["#fff1dd", "#74604c", 1.02]} />
      <directionalLight
        position={[-4, 8, 5]}
        color="#ffe2bd"
        intensity={1.55}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.0002}
      />
    </>
  );
}
