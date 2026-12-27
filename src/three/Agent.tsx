import React from "react";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import { COLORS } from "../theme";
import { useTime } from "../utils/useTime";
import { MAT } from "./materials";
import { Glow } from "./Atmosphere";

const ceramic = new THREE.MeshPhysicalMaterial({
  color: "#D9D6D0", roughness: 0.28, metalness: 0.05,
  clearcoat: 1, clearcoatRoughness: 0.12,
});
const visor = new THREE.MeshPhysicalMaterial({
  color: "#05080D", roughness: 0.06, metalness: 0.4, clearcoat: 1,
});

const Arm: React.FC<{ side: 1 | -1; swing: number }> = ({ side, swing }) => (
  <group position={[side * 0.52, 0.75, 0]} rotation={[-0.55 - swing * 0.18, 0, side * 0.12]}>
    <mesh material={MAT.graphite} castShadow>
      <sphereGeometry args={[0.12, 32, 32]} />
    </mesh>
    <mesh position={[side * 0.04, 0.03, 0]} scale={[1, 0.8, 1]} material={ceramic} castShadow>
      <sphereGeometry args={[0.16, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
    </mesh>
    <mesh position={[0, -0.3, 0]} material={ceramic} castShadow>
      <capsuleGeometry args={[0.085, 0.34, 8, 24]} />
    </mesh>
    <group position={[0, -0.58, 0]} rotation={[-0.9 - swing * 0.3, 0, 0]}>
      <mesh material={MAT.brass}>
        <sphereGeometry args={[0.085, 24, 24]} />
      </mesh>
      <mesh position={[0, -0.26, 0]} material={ceramic} castShadow>
        <capsuleGeometry args={[0.072, 0.28, 8, 24]} />
      </mesh>
      <RoundedBox args={[0.15, 0.09, 0.14]} radius={0.035} position={[0, -0.49, 0]} material={MAT.graphite} castShadow />
      {[-0.05, 0, 0.05].map((x, i) => (
        <mesh key={x} position={[x, -0.58, 0]} rotation={[Math.sin(swing * 3 + i) * 0.25, 0, 0]} material={MAT.steel}>
          <capsuleGeometry args={[0.018, 0.08, 4, 12]} />
        </mesh>
      ))}
    </group>
  </group>
);

/** `power` 0..1 lights the face and core. `work` 0..1 drives the arms. */
export const Agent: React.FC<JSX.IntrinsicElements["group"] & { power: number; work: number }> = ({
  power, work, ...props
}) => {
  const time = useTime();
  const swing = Math.sin(time * 7) * work;
  const breathe = Math.sin(time * 1.8) * 0.012;
  const blink = time % 3.2 < 0.12 ? 0.12 : 1;

  return (
    <group {...props}>
      <mesh position={[0, 0.45 + breathe, 0]} material={ceramic} castShadow receiveShadow>
        <capsuleGeometry args={[0.37, 0.42, 16, 64]} />
      </mesh>
      {[0.22, 0.68].map((y) => (
        <mesh key={y} position={[0, y + breathe, 0]} rotation={[Math.PI / 2, 0, 0]} material={MAT.brass}>
          <torusGeometry args={[0.373, 0.012, 12, 96]} />
        </mesh>
      ))}
      <mesh position={[0, 0.48 + breathe, 0.37]}>
        <circleGeometry args={[0.075, 48]} />
        <meshStandardMaterial color="#08141C" emissive={COLORS.ice} emissiveIntensity={power * (2 + Math.sin(time * 4) * 0.4)} />
      </mesh>
      <mesh position={[0, 0.48 + breathe, 0.375]} material={MAT.brass}>
        <torusGeometry args={[0.095, 0.016, 16, 64]} />
      </mesh>
      {[1.04, 1.1].map((y) => (
        <mesh key={y} position={[0, y, 0]} material={MAT.graphite}>
          <cylinderGeometry args={[0.13, 0.15, 0.045, 32]} />
        </mesh>
      ))}
      <group position={[0, 1.4 + breathe, 0]} rotation={[0.08 * work, Math.sin(time * 0.8) * 0.14, 0]}>
        <RoundedBox args={[0.66, 0.53, 0.55]} radius={0.23} smoothness={10} material={ceramic} castShadow />
        <RoundedBox args={[0.52, 0.32, 0.08]} radius={0.038} smoothness={6} position={[0, 0, 0.255]} material={visor} />
        {[-0.11, 0.11].map((x) => (
          <mesh key={x} position={[x, 0.01, 0.302]} scale={[1, blink, 1]}>
            <capsuleGeometry args={[0.032, 0.05, 8, 16]} />
            <meshStandardMaterial color="#10202C" emissive={COLORS.ice} emissiveIntensity={power * 3.2} />
          </mesh>
        ))}
        {[-0.35, 0.35].map((x) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={MAT.brass} castShadow>
            <cylinderGeometry args={[0.11, 0.11, 0.06, 40]} />
          </mesh>
        ))}
        <Glow position={[0, 0.01, 0.34]} color={COLORS.ice} size={0.85} intensity={power * 0.3} />
      </group>
      <Arm side={1} swing={swing} />
      <Arm side={-1} swing={-swing} />
      <pointLight position={[0, 0.6, 0.8]} color={COLORS.ice} intensity={power * 1.5} distance={3} />
    </group>
  );
};