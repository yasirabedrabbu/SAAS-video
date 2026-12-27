import React from "react";
import { RoundedBox } from "@react-three/drei";
import { COLORS } from "../theme";
import { useTime } from "../utils/useTime";
import { MAT } from "./materials";
import { Glow } from "./Atmosphere";

const Arm: React.FC<{ side: 1 | -1; swing: number }> = ({ side, swing }) => (
  <group position={[side * 0.52, 0.75, 0]} rotation={[-0.55 - swing * 0.18, 0, side * 0.12]}>
    <mesh material={MAT.steel} castShadow>
      <sphereGeometry args={[0.13, 32, 32]} />
    </mesh>
    <mesh position={[0, -0.3, 0]} material={MAT.graphite} castShadow>
      <capsuleGeometry args={[0.085, 0.38, 8, 24]} />
    </mesh>
    <group position={[0, -0.58, 0]} rotation={[-0.9 - swing * 0.3, 0, 0]}>
      <mesh material={MAT.steel}>
        <sphereGeometry args={[0.095, 24, 24]} />
      </mesh>
      <mesh position={[0, -0.27, 0]} material={MAT.graphite} castShadow>
        <capsuleGeometry args={[0.07, 0.34, 8, 24]} />
      </mesh>
      <RoundedBox args={[0.16, 0.12, 0.2]} radius={0.04} position={[0, -0.52, 0]} material={MAT.steel} castShadow />
    </group>
  </group>
);

/** `power` 0..1 lights the visor. `work` 0..1 drives the arm motion. */
export const Agent: React.FC<JSX.IntrinsicElements["group"] & { power: number; work: number }> = ({
  power, work, ...props
}) => {
  const time = useTime();
  const swing = Math.sin(time * 7) * work;
  return (
    <group {...props}>
      <mesh position={[0, 0.45, 0]} material={MAT.graphite} castShadow>
        <capsuleGeometry args={[0.38, 0.45, 12, 48]} />
      </mesh>
      <group position={[0, 1.38, 0]} rotation={[0.08 * work, Math.sin(time * 0.8) * 0.12, 0]}>
        <RoundedBox args={[0.62, 0.52, 0.55]} radius={0.22} smoothness={8} material={MAT.graphite} castShadow />
        <mesh position={[0, 0.02, 0.285]}>
          <torusGeometry args={[0.13, 0.025, 16, 64]} />
          <meshStandardMaterial color="#10202C" emissive={COLORS.ice} emissiveIntensity={power * 3} />
        </mesh>
        <Glow position={[0, 0.02, 0.31]} color={COLORS.ice} size={0.9} intensity={power * 0.5} />
      </group>
      <Arm side={1} swing={swing} />
      <Arm side={-1} swing={-swing} />
    </group>
  );
};