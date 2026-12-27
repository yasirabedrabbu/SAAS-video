import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import { FONTS } from "../fonts";
import { useTime } from "../utils/useTime";
import { MAT } from "./materials";
import { makeTextTexture } from "./textTexture";

const makeStrip = () => {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 1600;
  const ctx = c.getContext("2d")!;
  const shade = ctx.createLinearGradient(0, 0, 128, 0);
  shade.addColorStop(0, "#050608");
  shade.addColorStop(0.5, "#1B1D24");
  shade.addColorStop(1, "#050608");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 128, 1600);
  ctx.fillStyle = "#F5F1EA";
  ctx.font = `700 118px ${FONTS.mono}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let d = 0; d < 10; d++) ctx.fillText(String(d), 64, d * 160 + 80);
  return c;
};

const makeDial = () => {
  const c = document.createElement("canvas");
  c.width = c.height = 1024;
  const ctx = c.getContext("2d")!;
  const bg = ctx.createRadialGradient(512, 420, 40, 512, 512, 512);
  bg.addColorStop(0, "#FBF3E2");
  bg.addColorStop(1, "#BFAF90");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 1024);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.lineWidth = 34;
  ctx.strokeStyle = "#E8481C";
  ctx.beginPath();
  ctx.arc(512, 512, 400, -Math.PI / 2 + 0.6, -Math.PI / 2 + 1.2);
  ctx.stroke();

  for (let i = 0; i <= 50; i++) {
    const a = -1.2 + (i / 50) * 2.4;
    const major = i % 10 === 0;
    const inner = major ? 350 : 385;
    ctx.strokeStyle = "#1A1612";
    ctx.lineWidth = major ? 12 : 5;
    ctx.beginPath();
    ctx.moveTo(512 + Math.sin(a) * inner, 512 - Math.cos(a) * inner);
    ctx.lineTo(512 + Math.sin(a) * 420, 512 - Math.cos(a) * 420);
    ctx.stroke();
    if (major) {
      ctx.fillStyle = "#1A1612";
      ctx.font = `700 60px ${FONTS.mono}`;
      ctx.fillText(String(i * 2), 512 + Math.sin(a) * 285, 512 - Math.cos(a) * 285);
    }
  }
  ctx.fillStyle = "#1A1612";
  ctx.font = `700 76px ${FONTS.display}`;
  ctx.fillText("ACTIONS", 512, 700);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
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
    <mesh position={[x, 0, 0.372]}>
      <planeGeometry args={[0.235, 0.36]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
};

const Screw: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <group position={[x, y, 0.345]}>
    <mesh rotation={[Math.PI / 2, 0, 0]} material={MAT.brass} castShadow>
      <cylinderGeometry args={[0.048, 0.055, 0.035, 32]} />
    </mesh>
    <mesh position={[0, 0, 0.019]} rotation={[0, 0, x * 2 + y]} material={MAT.graphite}>
      <boxGeometry args={[0.07, 0.012, 0.006]} />
    </mesh>
  </group>
);

/** Five rolling drums. `value` may be fractional for smooth rolling. */
export const Meter: React.FC<JSX.IntrinsicElements["group"] & { value: number }> = ({ value, ...props }) => {
  const time = useTime();
  const strip = useMemo(makeStrip, []);
  const dial = useMemo(makeDial, []);
  const plate = useMemo(
    () => makeTextTexture("USAGE METER", { font: FONTS.display, color: "#1A120A", background: "#C9974A", size: 120 }),
    [],
  );
  const digits = [4, 3, 2, 1, 0].map((place) => {
    const v = value / 10 ** place;
    if (place === 0) return v % 10;
    return (Math.floor(v) % 10) + Math.max(0, ((v % 1) - 0.9) * 10);
  });
  const needle = 1.2 - ((value % 100) / 100) * 2.4 + Math.sin(time * 23) * 0.008;

  return (
    <group {...props}>
      <RoundedBox args={[1.75, 2.1, 0.6]} radius={0.16} smoothness={8} material={MAT.graphite} castShadow receiveShadow />
      <RoundedBox args={[1.64, 1.99, 0.05]} radius={0.024} position={[0, 0, 0.29]} material={MAT.brass} />
      <RoundedBox args={[1.56, 1.91, 0.05]} radius={0.024} position={[0, 0, 0.305]} material={MAT.graphite} receiveShadow />

      <group position={[0, 0.38, 0]}>
        <mesh position={[0, 0, 0.334]}>
          <circleGeometry args={[0.54, 96]} />
          <meshStandardMaterial map={dial} roughness={0.55} />
        </mesh>
        <group position={[0, 0, 0.36]} rotation={[0, 0, needle]}>
          <mesh position={[0, 0.17, 0]} castShadow>
            <coneGeometry args={[0.03, 0.54, 4]} />
            <meshStandardMaterial color="#D9381E" roughness={0.35} metalness={0.3} />
          </mesh>
          <mesh position={[0, -0.14, 0]} material={MAT.graphite} castShadow>
            <boxGeometry args={[0.06, 0.1, 0.02]} />
          </mesh>
        </group>
        <mesh position={[0, 0, 0.375]} rotation={[Math.PI / 2, 0, 0]} material={MAT.brass}>
          <cylinderGeometry args={[0.065, 0.075, 0.05, 40]} />
        </mesh>
        <mesh position={[0, 0, 0.36]} material={MAT.brass} castShadow>
          <torusGeometry args={[0.575, 0.06, 32, 128]} />
        </mesh>
        <mesh position={[0, 0, 0.395]} material={MAT.steel}>
          <torusGeometry args={[0.525, 0.012, 16, 128]} />
        </mesh>
        <mesh position={[0, 0, 0.41]} material={MAT.glass}>
          <circleGeometry args={[0.53, 96]} />
        </mesh>
      </group>

      <group position={[0, -0.55, 0]}>
        <RoundedBox args={[1.44, 0.48, 0.06]} radius={0.028} position={[0, 0, 0.33]} material={MAT.brass} castShadow />
        {digits.map((d, i) => (
          <Drum key={i} strip={strip} digit={d} x={(i - 2) * 0.265} />
        ))}
      </group>

      <mesh position={[-0.08, -0.875, 0.335]}>
        <planeGeometry args={[0.6, 0.11]} />
        <meshStandardMaterial map={plate} metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0.45, -0.875, 0.34]}>
        <sphereGeometry args={[0.04, 24, 24]} />
        <meshStandardMaterial color="#3A0E05" emissive="#FF5A1F" emissiveIntensity={1.5 + Math.sin(time * 6)} />
      </mesh>

      {[[-0.69, 0.87], [0.69, 0.87], [-0.69, -0.87], [0.69, -0.87]].map(([x, y]) => (
        <Screw key={`${x}${y}`} x={x} y={y} />
      ))}
      {[-0.91, 0.91].map((x) => (
        <group key={x} position={[x, -0.25, 0]} rotation={[0, 0, Math.PI / 2]}>
          <mesh material={MAT.brass} castShadow>
            <cylinderGeometry args={[0.13, 0.13, 0.1, 48]} />
          </mesh>
          <mesh material={MAT.steel}>
            <cylinderGeometry args={[0.075, 0.075, 0.14, 8]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};