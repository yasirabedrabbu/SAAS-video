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
import { easeOutBack, easeOutExpo, lerp, progress } from "../utils/anim";
import { getLine, getSpan, SceneProps } from "./shared";

const Desk: React.FC<{ x: number; z: number }> = ({ x, z }) => (
  <group position={[x, 0, z]}>
    <RoundedBox args={[1.5, 0.09, 0.7]} radius={0.03} position={[0, 1.3, 0.75]} material={MAT.graphite} castShadow receiveShadow />
    {[-0.65, 0.65].map((dx) => (
      <mesh key={dx} position={[dx, 0.65, 0.75]} material={MAT.steel} castShadow>
        <boxGeometry args={[0.06, 1.28, 0.5]} />
      </mesh>
    ))}
    <RoundedBox args={[0.7, 0.45, 0.04]} radius={0.015} position={[0, 1.62, 0.95]} material={MAT.graphite} castShadow />
    <Chair position={[0, 0, 0]} />
  </group>
);

const SPOTS: [number, number][] = [
  [-2.2, -2.6], [0, -2.6], [2.2, -2.6],
  [-2.2, -5.2], [0, -5.2], [2.2, -5.2],
  [-2.2, -7.8], [2.2, -7.8],
];

const World: React.FC<SceneProps> = ({ timeline }) => {
  const time = useTime();
  const deal = getLine(timeline, "l2");
  const twist = getLine(timeline, "l3");
  const span = getSpan(timeline, 2);
  const worker = twist.words[4].start;
  const person = twist.words[7].start;

  const arrive = progress(time, worker - 0.3, worker + 0.8, easeOutExpo);
  const power = progress(time, person - 0.1, person + 0.5);

  const keys: CameraKey[] = [
    { t: span.start, pos: [2.4, 6.2, 9], target: [0, 1, -3], fov: 46 },
    { t: deal.words[6].start, pos: [1.2, 3.4, 8], target: [0, 1.5, -0.8], fov: 42 },
    { t: twist.start, pos: [0.3, 2.3, 7.2], target: [0, 1.8, 0], fov: 38 },
    { t: person, pos: [-0.4, 2.2, 5.8], target: [0, 2.0, 0], fov: 36 },
    { t: span.end, pos: [-0.7, 2.4, 4.9], target: [0, 2.2, 0], fov: 34 },
  ];

  const tags = [
    { text: "1 PERSON", at: deal.words[6].start, y: 3.55 },
    { text: "1 SEAT", at: deal.words[8].start, y: 3.1 },
    { text: "1 FEE", at: deal.words[10].start, y: 2.65 },
  ];
  const fade = 1 - progress(time, twist.start - 0.2, twist.start + 0.4);

  return (
    <>
      <CameraRig keys={keys} />
      <Sky sun={1 - arrive * 0.6} />
      <Floor />
      <Shafts color={arrive > 0.5 ? COLORS.ice : COLORS.gold} intensity={0.14} />
      <Dust color={arrive > 0.5 ? COLORS.ice : COLORS.gold} />
      {SPOTS.map(([x, z]) => (
        <Desk key={`${x}_${z}`} x={x} z={z} />
      ))}
      <Chair position={[0, 0, 0]} />
      {tags.map((tag) => {
        const pop = progress(time, tag.at, tag.at + 0.35, easeOutBack);
        return (
          <Label key={tag.text} text={tag.text} width={1.8} position={[0, tag.y, 0]} scale={pop} opacity={Math.min(1, pop) * fade} />
        );
      })}
      <group visible={time > worker - 0.3}>
        <Agent position={[0, lerp(4.8, 1.15, arrive), -0.05]} scale={0.9} power={power} work={0} />
      </group>
      <Glow position={[0, 2.4, -1]} color={COLORS.ice} size={4.5} intensity={power * 0.45} />
    </>
  );
};

export const Scene2Seats: React.FC<SceneProps> = (props) => {
  const time = useTime();
  const worker = getLine(props.timeline, "l3").words[4].start;
  return (
    <SceneCanvas warmth={1 - progress(time, worker - 0.3, worker + 0.8)}>
      <World {...props} />
    </SceneCanvas>
  );
};