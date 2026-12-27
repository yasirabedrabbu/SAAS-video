import React from "react";
import { SceneCanvas } from "../three/SceneCanvas";
import { CameraKey, CameraRig } from "../three/CameraRig";
import { Dust, Floor, Glow, Shafts, Sky } from "../three/Atmosphere";
import { Chair } from "../three/Chair";
import { Agent } from "../three/Agent";
import { Label, Sparks } from "../three/Props";
import { MAT } from "../three/materials";
import { COLORS } from "../theme";
import { useTime } from "../utils/useTime";
import { progress } from "../utils/anim";
import { getActionTimes } from "./actions";
import { getLine, getSpan, SceneProps } from "./shared";

const World: React.FC<SceneProps> = ({ timeline }) => {
  const time = useTime();
  const span = getSpan(timeline, 4);
  const person = getLine(timeline, "l7").start;
  const machine = getLine(timeline, "l8").start;
  const actions = getActionTimes(timeline);
  const count = actions.filter((t) => t <= time).length;

  const human = progress(time, person - 0.2, person + 0.2) * (1 - progress(time, machine - 0.3, machine + 0.2));
  const work = progress(time, machine, machine + 0.5);

  const keys: CameraKey[] = [
    { t: span.start, pos: [0, 2.7, 9.4], target: [0, 1.7, 0], fov: 40 },
    { t: person, pos: [-1.3, 2.2, 7.4], target: [-0.6, 1.6, 0], fov: 38 },
    { t: machine, pos: [-0.2, 2.4, 8.2], target: [0, 1.7, 0], fov: 39 },
    { t: span.end, pos: [1.6, 2.5, 6.8], target: [0.6, 1.8, 0], fov: 38 },
  ];

  return (
    <>
      <CameraRig keys={keys} />
      <Sky sun={0.7} />
      <Floor />
      <Shafts intensity={0.1} />
      <Dust count={350} />
      <Chair position={[-0.95, 0, 0]} rotation={[0, 0.35, 0]} />
      <Glow position={[-0.95, 1.8, -0.9]} color={COLORS.gold} size={3.5} intensity={0.2 + human * 0.45} />
      <mesh position={[0.95, 0.5, 0]} material={MAT.graphite} castShadow receiveShadow>
        <cylinderGeometry args={[0.55, 0.65, 1, 48]} />
      </mesh>
      <Agent position={[0.95, 1.05, 0]} rotation={[0, -0.3, 0]} scale={0.9} power={1} work={work} />
      <Glow position={[0.95, 2.1, -0.9]} color={COLORS.ice} size={3.5} intensity={0.2 + work * 0.35} />
      <Sparks times={actions} origin={[0.95, 1.7, 0.7]} />
      <group visible={count > 0}>
        <Label text={`${count} ${count === 1 ? "ACTION" : "ACTIONS"}`} width={2.4} color={COLORS.ice} position={[0.45, 3.65, 0]} />
      </group>
    </>
  );
};

export const Scene4Choice: React.FC<SceneProps> = (props) => (
  <SceneCanvas warmth={0.5}>
    <World {...props} />
  </SceneCanvas>
);