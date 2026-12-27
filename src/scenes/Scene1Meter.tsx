import React from "react";
import { RoundedBox } from "@react-three/drei";
import { SceneCanvas } from "../three/SceneCanvas";
import { CameraKey, CameraRig } from "../three/CameraRig";
import { Dust, Floor, Glow, Shafts, Sky } from "../three/Atmosphere";
import { Meter } from "../three/Meter";
import { MAT } from "../three/materials";
import { COLORS } from "../theme";
import { useTime } from "../utils/useTime";
import { easeOutBack, lerp, progress } from "../utils/anim";
import { getLine, getSpan, SceneProps } from "./shared";

const Plinth: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <group position={[x, y, 0]}>
    <RoundedBox args={[1.55, 0.1, 1]} radius={0.03} position={[0, 0.05, 0]} material={MAT.steel} castShadow receiveShadow />
    <RoundedBox args={[1.4, 0.64, 0.86]} radius={0.05} position={[0, 0.42, 0]} material={MAT.floor} castShadow receiveShadow />
    <mesh position={[0, 0.42, 0.437]}>
      <boxGeometry args={[1.1, 0.025, 0.01]} />
      <meshBasicMaterial color="#FF7A35" toneMapped={false} />
    </mesh>
    <RoundedBox args={[1.5, 0.08, 0.95]} radius={0.025} position={[0, 0.77, 0]} material={MAT.brass} castShadow />
  </group>
);

const World: React.FC<SceneProps> = ({ timeline }) => {
  const time = useTime();
  const line = getLine(timeline, "l1");
  const span = getSpan(timeline, 1);
  const second = line.words[8].start;
  const landed = line.words[9].start;

  const rise = progress(time, second - 0.15, landed + 0.15, easeOutBack);
  const slide = progress(time, second - 0.5, second + 0.2);
  const whip = progress(time, span.end - 0.35, span.end);

  const keys: CameraKey[] = [
    { t: 0, pos: [1.2, 1.1, 7.2], target: [0, 1.9, 0], fov: 34 },
    { t: second, pos: [0.4, 1.6, 7.8], target: [0, 1.8, 0], fov: 38 },
    { t: span.end - 0.35, pos: [-0.3, 2.0, 8.4], target: [0, 1.7, 0], fov: 40 },
    { t: span.end, pos: [-0.3, -0.5, 8.0], target: [0, -1.6, 0], fov: 46 },
  ];

  const firstX = lerp(0, -0.76, slide);
  const secondY = lerp(-2.6, 0, rise);
  const impact = Math.max(0, 1 - Math.abs(time - landed - 0.15) * 5);

  return (
    <>
      <CameraRig keys={keys} shake={0.01 + impact * 0.07 + whip * 0.04} />
      <Sky sun={0.8 + rise * 0.6} />
      <Floor />
      <Shafts intensity={0.14} />
      <Dust count={450} />
      <Plinth x={firstX} y={0} />
      <Meter position={[firstX, 1.62, 0]} scale={0.76} value={7 + time * 0.6} />
      <group visible={time > second - 0.2}>
        <Plinth x={0.76} y={secondY} />
        <Meter position={[0.76, 1.62 + secondY, 0]} scale={0.76} value={Math.max(0, time - landed) * 9} />
      </group>
      <Glow position={[0.76, 1.8, -0.7]} color={COLORS.ember} size={4} intensity={rise * 0.55} />
    </>
  );
};

export const Scene1Meter: React.FC<SceneProps> = (props) => (
  <SceneCanvas warmth={1}>
    <World {...props} />
  </SceneCanvas>
);