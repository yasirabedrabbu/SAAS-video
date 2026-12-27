import React from "react";
import { AbsoluteFill } from "remotion";
import { SceneCanvas } from "../three/SceneCanvas";
import { CameraKey, CameraRig } from "../three/CameraRig";
import { Dust, Floor, Glow, Shafts, Sky } from "../three/Atmosphere";
import { CalendarPages, Label, PriceTag } from "../three/Props";
import { COLORS } from "../theme";
import { useTime } from "../utils/useTime";
import { easeOutBack, lerp, progress } from "../utils/anim";
import { getLine, getSpan, SceneProps } from "./shared";

const World: React.FC<SceneProps> = ({ timeline }) => {
  const time = useTime();
  const price = getLine(timeline, "l4");
  const whisper = getLine(timeline, "l5");
  const span = getSpan(timeline, 3);
  const priceWord = price.words[5].start;
  const month = whisper.words[4].start;

  const drop = progress(time, span.start, priceWord + 0.2, easeOutBack);
  const strike = progress(time, month, month + 0.35);
  const swing = Math.sin((time - priceWord) * 4) * 0.22 * Math.exp(-Math.max(0, time - priceWord) * 1.1);

  const keys: CameraKey[] = [
    { t: span.start, pos: [-2.2, 1.4, 6.6], target: [0, 2.2, 0], fov: 40 },
    { t: priceWord, pos: [-0.8, 2.2, 6.2], target: [0, 2.1, 0], fov: 36 },
    { t: whisper.start, pos: [0.6, 2.3, 6.0], target: [0, 1.9, 0], fov: 36 },
    { t: span.end, pos: [1.1, 2.0, 7.0], target: [0, 1.9, 0], fov: 40 },
  ];

  return (
    <>
      <CameraRig keys={keys} />
      <Sky sun={0.6} />
      <Floor />
      <Shafts intensity={0.11} />
      <Dust count={300} />
      <CalendarPages p={progress(time, whisper.start, span.end)} />
      <PriceTag text="PRICED" position={[0, lerp(6.5, 2.15, drop), 0]} rotation={[0, Math.sin(time * 0.7) * 0.18, swing]} />
      <group visible={time > whisper.start}>
        <Label text="/ month" width={2} color={COLORS.paper} position={[0, 0.65, 0.4]} />
        <mesh position={[-0.65 + strike * 0.65, 0.65, 0.45]} scale={[Math.max(0.001, strike), 1, 1]}>
          <boxGeometry args={[1.3, 0.06, 0.02]} />
          <meshBasicMaterial color={COLORS.ember} toneMapped={false} />
        </mesh>
      </group>
      <Glow position={[0, 2.2, -1]} color={COLORS.ember} size={4.5} intensity={0.35 + strike * 0.2} />
    </>
  );
};

export const Scene3Price: React.FC<SceneProps> = (props) => {
  const time = useTime();
  const whisper = getLine(props.timeline, "l5");
  const dim =
    progress(time, whisper.start - 0.3, whisper.start + 0.2) *
    (1 - progress(time, whisper.end, whisper.end + 0.5));

  return (
    <AbsoluteFill>
      <SceneCanvas warmth={0.8}>
        <World {...props} />
      </SceneCanvas>
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 50% 45%, transparent 25%, black 85%)",
          opacity: dim * 0.8,
        }}
      />
    </AbsoluteFill>
  );
};