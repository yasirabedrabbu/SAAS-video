import React from "react";
import { AbsoluteFill } from "remotion";
import { SceneCanvas } from "../three/SceneCanvas";
import { CameraKey, CameraRig } from "../three/CameraRig";
import { Dust, Floor, Glow, Shafts, Sky } from "../three/Atmosphere";
import { Meter } from "../three/Meter";
import { Label, Sparks } from "../three/Props";
import { COLORS } from "../theme";
import { useTime } from "../utils/useTime";
import { easeOutBack, easeOutExpo, lerp, progress } from "../utils/anim";
import { getLine, getSpan, SceneProps } from "./shared";

const World: React.FC<SceneProps> = ({ timeline }) => {
  const time = useTime();
  const span = getSpan(timeline, 6);
  const question = getLine(timeline, "l12");
  const brand = getLine(timeline, "l13");
  const works = question.words[7].start;
  const freeze = question.end;

  // Closed-form acceleration, so any frame can be rendered independently.
  const run = Math.max(0, Math.min(time, freeze) - span.start);
  const boost = Math.max(0, Math.min(time, freeze) - works);
  const value = 20 + run * 3 + boost * boost * 60;

  const reveal = progress(time, brand.start - 0.35, brand.start + 0.5, easeOutExpo);
  const title = progress(time, brand.start, brand.start + 0.5, easeOutBack);

  const keys: CameraKey[] = [
    { t: span.start, pos: [-0.8, 1.2, 6.8], target: [0, 1.7, 0], fov: 38 },
    { t: works, pos: [0, 2.2, 6.6], target: [0, 1.8, 0], fov: 38 },
    { t: freeze, pos: [0.3, 3.2, 6.0], target: [0, 1.8, 0], fov: 36 },
    { t: brand.start + 0.5, pos: [0, 2.4, 8.6], target: [0, 2.2, 0], fov: 40 },
    { t: span.end, pos: [0, 2.4, 8.0], target: [0, 2.2, 0], fov: 40 },
  ];

  const burst = Array.from({ length: 40 }, (_, i) => brand.start + i * 0.008);

  return (
    <>
      <CameraRig keys={keys} shake={time < freeze ? 0.01 + boost * 0.025 : 0.004} />
      <Sky sun={0.7 + reveal * 0.8} />
      <Floor />
      <Shafts intensity={0.12 + reveal * 0.08} />
      <Dust count={500} />
      <Meter position={[0, lerp(1.55, 0.95, reveal), 0]} scale={lerp(1.1, 0.6, reveal)} value={value} />
      <Sparks times={burst} origin={[0, 2.5, 0.5]} />
      <group visible={time >= brand.start}>
        <Label text="CoDesign" width={3.6} position={[0, 3.6, 0]} scale={title} />
        <Label text="Forge." width={3.6} color={COLORS.ember} position={[0, 2.85, 0]} scale={title} />
      </group>
      <Glow position={[0, 2.8, -1]} color={COLORS.ember} size={6} intensity={0.2 + reveal * 0.5} />
    </>
  );
};

export const Scene6Payoff: React.FC<SceneProps> = (props) => {
  const time = useTime();
  const brand = getLine(props.timeline, "l13");
  const glow = progress(time, brand.start, brand.start + 0.8);

  return (
    <AbsoluteFill>
      <SceneCanvas warmth={1}>
        <World {...props} />
      </SceneCanvas>
      <AbsoluteFill
        style={{
          background: `linear-gradient(0deg, ${COLORS.crimson}55, ${COLORS.ember}22 25%, transparent 55%)`,
          opacity: glow,
        }}
      />
    </AbsoluteFill>
  );
};