import React from "react";
import { RoundedBox } from "@react-three/drei";
import { MAT } from "./materials";

export const Chair: React.FC<JSX.IntrinsicElements["group"]> = (props) => (
  <group {...props}>
    <RoundedBox args={[1, 0.18, 0.95]} radius={0.07} smoothness={4} position={[0, 0.95, 0]} material={MAT.leather} castShadow receiveShadow />
    <RoundedBox args={[0.95, 1.15, 0.16]} radius={0.07} smoothness={4} position={[0, 1.7, -0.48]} rotation={[-0.1, 0, 0]} material={MAT.leather} castShadow />
    {[-0.58, 0.58].map((x) => (
      <RoundedBox key={x} args={[0.12, 0.08, 0.7]} radius={0.035} position={[x, 1.3, -0.05]} material={MAT.steel} castShadow />
    ))}
    <mesh position={[0, 0.5, 0]} material={MAT.steel} castShadow>
      <cylinderGeometry args={[0.07, 0.09, 0.8, 24]} />
    </mesh>
    {[0, 1, 2, 3, 4].map((i) => (
      <group key={i} rotation={[0, (i / 5) * Math.PI * 2, 0]}>
        <RoundedBox args={[0.09, 0.08, 0.62]} radius={0.03} position={[0, 0.13, 0.3]} material={MAT.steel} castShadow />
        <mesh position={[0, 0.07, 0.6]} rotation={[0, 0, Math.PI / 2]} material={MAT.graphite} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 0.09, 20]} />
        </mesh>
      </group>
    ))}
  </group>
);