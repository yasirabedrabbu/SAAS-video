import React from "react";
import { AbsoluteFill } from "remotion";
import type { VideoProps } from "./Root";
import { Captions } from "./overlay/Captions";
import { SoundDesign } from "./overlay/SoundDesign";
import { Scene1Meter } from "./scenes/Scene1Meter";
import { Scene2Seats } from "./scenes/Scene2Seats";
import { Scene3Price } from "./scenes/Scene3Price";
import { Scene4Choice } from "./scenes/Scene4Choice";
import { Scene5Pricing } from "./scenes/Scene5Pricing";
import { Scene6Payoff } from "./scenes/Scene6Payoff";
import { COLORS } from "./theme";
import { useTime } from "./utils/useTime";

const SCENES = [Scene1Meter, Scene2Seats, Scene3Price, Scene4Choice, Scene5Pricing, Scene6Payoff];

export const Video: React.FC<VideoProps> = ({ timeline }) => {
  const time = useTime();
  const index = timeline.scenes.findIndex((s) => time >= s.start && time < s.end);
  const Scene = SCENES[index === -1 ? SCENES.length - 1 : index];

  // Short dip to black at each scene change.
  const dip = Math.max(0, ...timeline.scenes.slice(1).map((s) => 1 - Math.abs(time - s.start) / 0.18));

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.obsidian }}>
      <Scene timeline={timeline} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.6) 100%)" }} />
      <AbsoluteFill style={{ backgroundColor: COLORS.obsidian, opacity: dip }} />
      <Captions timeline={timeline} />
      <SoundDesign timeline={timeline} />
    </AbsoluteFill>
  );
};