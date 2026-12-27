import React from "react";
import { RoundedBox } from "@react-three/drei";
import { SceneCanvas } from "../three/SceneCanvas";
import { CameraKey, CameraRig } from "../three/CameraRig";
import { Dust, Floor, Glow, Shafts, Sky } from "../three/Atmosphere";
import { Chair } from "../three/Chair";
import { Agent } from "../three/Agent";
import { Label } from "../three/Props";
import { MAT } from "../three/materials";
import { COLORS } from "../theme";
import { useTime } from "../utils/useTime";
import { easeOutBack, progress } from "../utils/anim";
import { getLine, getSpan, SceneProps } from "./shared";

const ActionTrack: React.FC = () => {
  const time = useTime();
  return (
    <group position={[0, 0.35, 1]}>
      <RoundedBox args={[7, 0.12, 0.6]} radius={0.05} material={MAT.graphite} receiveShadow />
      {Array.from({ length: 10 }, (_, i) => {
        const x = ((i * 0.7 + time * 1.1) % 7) - 3.5;
        const passed = x > 0;
        return (
          <RoundedBox key={i} args={[0.3, 0.3, 0.3]} radius={0.06} position={[x, 0.23, 0]} castShadow>
            <meshStandardMaterial
              color={COLORS.graphite}
              emissive={passed ? COLORS.ember : COLORS.ice}
              emissiveIntensity={passed ? 1.6 : 0.6}
            />
          </RoundedBox>
        );
      })}
      <mesh position={[0, 0.35, 0]} material={MAT.brass}>
        <torusGeometry args={[0.38, 0.04, 16, 64]} />
      </mesh>
    </group>
  );
};

const World: React.FC<SceneProps> = ({ timeline }) => {
  const time = useTime();
  const span = getSpan(timeline, 5);
  const offer = getLine(timeline, "l9");
  const seat = getLine(timeline, "l10");
  const [agents, one, ten, action, feb] = [3, 5, 7, 9, 12].map((i) => offer.words[i].start);
  const company = seat.words[7].start;

  const out = progress(time, seat.start - 0.4, seat.start + 0.2);
  const together = progress(time, company - 0.5, company + 0.3);
  const pop = (at: number) => progress(time, at, at + 0.4, easeOutBack) * (1 - out);

  const keys: CameraKey[] = [
    { t: span.start, pos: [-1, 2.2, 9], target: [0, 2.1, 0], fov: 42 },
    { t: ten, pos: [0, 2.4, 8.4], target: [0, 2.3, 0], fov: 40 },
    { t: seat.start - 0.4, pos: [0.6, 2.5, 8.8], target: [0, 2.2, 0], fov: 40 },
    { t: company, pos: [0, 2.3, 7.6], target: [0, 1.6, 0], fov: 39 },
    { t: span.end, pos: [0, 2.6, 8.4], target: [0, 1.6, 0], fov: 40 },
  ];

  const text = (s: string, width: number, at: number, x: number, y: number, color?: string) => (
    <Label text={s} width={width} color={color} position={[x, y, 0]} scale={pop(at)} opacity={Math.min(1, pop(at))} />
  );

  return (
    <>
      <CameraRig keys={keys} />
      <Sky sun={0.8} />
      <Floor />
      <Shafts intensity={0.12} />
      <Dust count={350} />
      {text("COMPANY-WIDE AI AGENTS", 2.9, agents, 0, 4.45, COLORS.ice)}
      {text("1¢", 4, one, -0.75, 3.55, COLORS.gold)}
      {text("10¢", 4, ten, 0.75, 3.55, COLORS.ember)}
      {text("PER ACTION", 2.8, action, 0, 2.65)}
      {text("FROM FEBRUARY 2027", 2.9, feb, 0, 1.95, COLORS.gold)}
      <group visible={out < 1} position={[0, -out * 2, 0]}>
        <ActionTrack />
      </group>
      <group visible={out > 0}>
        <Chair position={[-0.8, -2.5 * (1 - out), 0]} rotation={[0, 0.3, 0]} />
        <group position={[2.6 - together * 1.75, 0.55, 0]} visible={time > company - 0.5}>
          <Agent scale={0.95} rotation={[0, -0.35, 0]} power={together} work={0.15} />
          <mesh position={[0, -0.05, 0]} material={MAT.graphite} castShadow>
            <cylinderGeometry args={[0.45, 0.55, 1, 48]} />
          </mesh>
        </group>
      </group>
      <Glow position={[-0.8, 1.8, -0.9]} color={COLORS.gold} size={3.5} intensity={out * 0.4} />
      <Glow position={[0.85, 2, -0.9]} color={COLORS.ice} size={3.5} intensity={together * 0.4} />
    </>
  );
};

export const Scene5Pricing: React.FC<SceneProps> = (props) => (
  <SceneCanvas warmth={0.7}>
    <World {...props} />
  </SceneCanvas>
);