import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useVideoConfig } from "remotion";
import * as THREE from "three";
import { useFontsReady } from "../fonts";
import { COLORS } from "../theme";
import { Studio, StudioEnv } from "./Studio";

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
      shadows="soft"
      camera={{ fov: 40, near: 0.1, far: 80, position: [0, 2, 8] }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
    >
      <color attach="background" args={[COLORS.obsidian]} />
      <fog attach="fog" args={["#120D11", 10, 34]} />
      <StudioEnv />
      <Studio />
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
      <directionalLight color="#7FB8FF" intensity={1.8} position={[2, 4, -6]} />
      {children}
    </ThreeCanvas>
  );
};