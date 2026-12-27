import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import { FONTS } from "../fonts";
import { MAT } from "./materials";

const makeStrip = () => {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 1600;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#0D0E12";
  ctx.fillRect(0, 0, 128, 1600);
  ctx.fillStyle = "#F5F1EA";
  ctx.font = `700 118px ${FONTS.mono}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let d = 0; d < 10; d++) ctx.fillText(String(d), 64, d * 160 + 80);
  return c;
};

const Drum: React.FC<{ strip: HTMLCanvasElement; digit: number; x: number }> = ({ strip, digit, x }) => {
  const tex = useMemo(() => {
    const t = new THREE.CanvasTexture(strip);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1, 0.1);
    return t;
  }, [strip]);
  tex.offset.y = 0.9 - digit / 10;
  return (
    <mesh position={[x, 0, 0.325]}>
      <planeGeometry args={[0.24, 0.34]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
};

/** Five rolling drums. `value` may be fractional for smooth rolling. */
export const Meter: React.FC<JSX.IntrinsicElements["group"] & { value: number }> = ({ value, ...props }) => {
  const strip = useMemo(makeStrip, []);
  const digits = [4, 3, 2, 1, 0].map((place) => {
    const v = value / 10 ** place;
    if (place === 0) return v % 10;
    return (Math.floor(v) % 10) + Math.max(0, ((v % 1) - 0.9) * 10);
  });
  const needle = 1.2 - ((value % 100) / 100) * 2.4;

  return (
    <group {...props}>
      <RoundedBox args={[1.75, 2.1, 0.6]} radius={0.16} smoothness={6} material={MAT.graphite} castShadow receiveShadow />
      <mesh position={[0, 0.38, 0.31]} material={MAT.brass}>
        <torusGeometry args={[0.55, 0.055, 24, 96]} />
      </mesh>
      <group position={[0, 0.38, 0.33]} rotation={[0, 0, needle]}>
        <mesh position={[0, 0.2, 0]} material={MAT.brass}>
          <boxGeometry args={[0.028, 0.44, 0.02]} />
        </mesh>
      </group>
      <mesh position={[0, 0.38, 0.37]} material={MAT.glass}>
        <circleGeometry args={[0.52, 64]} />
      </mesh>
      <group position={[0, -0.55, 0]}>
        <RoundedBox args={[1.42, 0.46, 0.05]} radius={0.02} position={[0, 0, 0.29]} material={MAT.brass} />
        {digits.map((d, i) => (
          <Drum key={i} strip={strip} digit={d} x={(i - 2) * 0.26} />
        ))}
      </group>
    </group>
  );
};