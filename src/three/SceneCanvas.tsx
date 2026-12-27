import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useVideoConfig } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useFontsReady } from "../fonts";
import { COLORS } from "../theme";

const Env: React.FC = () => {
  const gl = useThree((s) => s.gl);
  const texture = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const result = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    return result;
  }, [gl]);
  return <primitive object={texture} attach="environment" />;
};

export const SceneCanvas: React.FC<{ warmth?: number; children: React.ReactNode }> = ({
  warmth = 1, children,
}) => {
  const { width, height } = useVideoConfig();
  const ready = useFontsReady();
  if (!ready) return null;
  const key = new THREE.Color(COLORS.ice).lerp(new THREE.Color("#FFA45C"), warmth);

  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      camera={{ fov: 40, near: 0.1, far: 80, position: [0, 2, 8] }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
    >
      <color attach="background" args={[COLORS.obsidian]} />
      <fog attach="fog" args={["#120D11", 9, 28]} />
      <Env />
      <hemisphereLight args={["#56647F", "#1A0E0A", 0.55]} />
      <directionalLight
        castShadow
        color={key}
        intensity={3.2}
        position={[5, 6, 3]}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
      />
      <directionalLight color={COLORS.crimson} intensity={1.4} position={[-5, 3, -4]} />
      {children}
    </ThreeCanvas>
  );
};