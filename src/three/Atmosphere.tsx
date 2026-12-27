import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { dustFragment, dustVertex, glowFragment, shaftFragment, skyFragment, uvVertex } from "../shaders/common";
import { useTime } from "../utils/useTime";
import { COLORS } from "../theme";
import { MAT } from "./materials";

const additive = (fragmentShader: string, color: string) =>
  new THREE.ShaderMaterial({
    vertexShader: uvVertex,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uIntensity: { value: 0 },
      uTime: { value: 0 },
    },
  });

export const Sky: React.FC<{ sun?: number }> = ({ sun = 1 }) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: uvVertex,
    fragmentShader: skyFragment,
    fog: false,
    uniforms: {
      uTop: { value: new THREE.Color(COLORS.obsidian) },
      uHorizon: { value: new THREE.Color("#3A1712") },
      uSun: { value: new THREE.Color(COLORS.ember) },
      uSunPower: { value: 1 },
    },
  }), []);
  mat.uniforms.uSunPower.value = sun;
  return (
    <mesh position={[0, 5, -22]} material={mat}>
      <planeGeometry args={[36, 44]} />
    </mesh>
  );
};

export const Glow: React.FC<{
  position: [number, number, number]; color: string; size: number; intensity: number;
}> = ({ position, color, size, intensity }) => {
  const mat = useMemo(() => additive(glowFragment, color), [color]);
  mat.uniforms.uIntensity.value = intensity;
  return (
    <mesh position={position} material={mat}>
      <planeGeometry args={[size, size]} />
    </mesh>
  );
};

export const Shafts: React.FC<{ color?: string; intensity?: number }> = ({
  color = COLORS.gold, intensity = 0.16,
}) => {
  const time = useTime();
  const mat = useMemo(() => additive(shaftFragment, color), [color]);
  mat.uniforms.uTime.value = time;
  mat.uniforms.uIntensity.value = intensity;
  return (
    <group position={[2.2, 3.2, -3]} rotation={[0, -0.25, -0.5]}>
      {[-1.4, 0, 1.5].map((x, i) => (
        <mesh key={x} position={[x, 0, i * 0.3]} material={mat}>
          <planeGeometry args={[0.9 + i * 0.25, 9]} />
        </mesh>
      ))}
    </group>
  );
};

export const Dust: React.FC<{ count?: number; color?: string }> = ({
  count = 500, color = COLORS.gold,
}) => {
  const time = useTime();
  const [positions, seeds] = useMemo(() => {
    const p = new Float32Array(count * 3);
    const s = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      p.set([(random(`dx${i}`) - 0.5) * 12, random(`dy${i}`) * 7, (random(`dz${i}`) - 0.6) * 10], i * 3);
      s[i] = random(`ds${i}`);
    }
    return [p, s];
  }, [count]);
  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: dustVertex,
    fragmentShader: dustFragment,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(color) } },
  }), [color]);
  mat.uniforms.uTime.value = time;
  return (
    <points material={mat} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
      </bufferGeometry>
    </points>
  );
};

export const Floor: React.FC = () => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={MAT.floor}>
    <planeGeometry args={[60, 60]} />
  </mesh>
);