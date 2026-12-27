import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { FONTS } from "../fonts";
import { COLORS } from "../theme";
import { useTime } from "../utils/useTime";
import { MAT } from "./materials";
import { makeTextTexture } from "./textTexture";

export const Label: React.FC<JSX.IntrinsicElements["group"] & {
  text: string; width: number; color?: string; opacity?: number;
}> = ({ text, width, color, opacity = 1, ...props }) => {
  const tex = useMemo(() => makeTextTexture(text, { font: FONTS.display, color }), [text, color]);
  return (
    <group {...props}>
      <mesh>
        <planeGeometry args={[width, width / 4]} />
        <meshBasicMaterial map={tex} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
};

export const PriceTag: React.FC<JSX.IntrinsicElements["group"] & { text: string }> = ({ text, ...props }) => {
  const geometry = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.8, -1);
    s.lineTo(0.8, -1);
    s.lineTo(0.8, 0.55);
    s.lineTo(0, 1.2);
    s.lineTo(-0.8, 0.55);
    s.closePath();
    const hole = new THREE.Path();
    hole.absarc(0, 0.72, 0.11, 0, Math.PI * 2, true);
    s.holes.push(hole);
    return new THREE.ExtrudeGeometry(s, {
      depth: 0.12, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 4,
    });
  }, []);
  return (
    <group {...props}>
      <mesh geometry={geometry} material={MAT.brass} castShadow />
      <mesh position={[0, 3.3, 0.06]} material={MAT.steel}>
        <cylinderGeometry args={[0.015, 0.015, 5, 8]} />
      </mesh>
      <Label text={text} width={1.5} color={COLORS.obsidian} position={[0, -0.2, 0.18]} />
    </group>
  );
};

/** Calendar pages that peel away as `p` goes from 0 to 1. */
export const CalendarPages: React.FC<{ p: number }> = ({ p }) => {
  const time = useTime();
  return (
    <group>
      {Array.from({ length: 18 }, (_, i) => {
        const local = Math.max(0, p * 1.6 - i * 0.035);
        const dir = random(`page-dir-${i}`) - 0.5;
        return (
          <mesh
            key={i}
            material={MAT.paper}
            visible={local < 1.3}
            position={[
              -1.6 + dir * local * 4,
              1.8 + local * (1 + random(`page-y-${i}`) * 2) + Math.sin(time * 3 + i) * local * 0.15,
              -0.5 - i * 0.012 + local * dir * 2,
            ]}
            rotation={[local * 3 * dir, local * 4, local * dir * 5]}
          >
            <planeGeometry args={[0.75, 0.95]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** One rising spark per machine action. */
export const Sparks: React.FC<{ times: number[]; origin: [number, number, number] }> = ({ times, origin }) => {
  const time = useTime();
  return (
    <group position={origin}>
      {times.map((t0, i) => {
        const age = time - t0;
        if (age < 0 || age > 1.2) return null;
        const vx = (random(`spark-x-${i}`) - 0.5) * 1.6;
        return (
          <mesh
            key={i}
            position={[vx * age, age * 2 - age * age * 0.8, age * 0.3]}
            rotation={[0, 0, -vx * 0.5]}
            scale={[1, 1 - age / 1.2, 1]}
          >
            <capsuleGeometry args={[0.018, 0.16, 4, 8]} />
            <meshBasicMaterial color={COLORS.gold} transparent opacity={1 - age / 1.2} />
          </mesh>
        );
      })}
    </group>
  );
};