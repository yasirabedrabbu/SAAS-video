import React, { useMemo } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { Timeline } from "../data/timing";
import { getLine } from "../scenes/shared";
import { useTime } from "../utils/useTime";
import { lerp, progress } from "../utils/anim";

const WARMTH = [0.9, 0.85, 0.7, 0.45, 0.65, 1];

const makeGrain = () => {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(256, 256);
  for (let i = 0; i < 256 * 256; i++) {
    const v = 98 + random(`fg-${i}`) * 60;
    img.data.set([v, v, v, 255], i * 4);
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
};

export const Grade: React.FC<{ timeline: Timeline; children: React.ReactNode }> = ({ timeline, children }) => {
  const time = useTime();
  const frame = useCurrentFrame();
  const grain = useMemo(makeGrain, []);
  const index = Math.max(0, timeline.scenes.findIndex((s) => time >= s.start && time < s.end));
  let warmth = WARMTH[index];
  if (index === 1) {
    const worker = getLine(timeline, "l3").words[4].start;
    warmth = lerp(WARMTH[1], 0.25, progress(time, worker - 0.3, worker + 0.8));
  }
  // Grain changes 24 times a second for a film feel.
  const g = Math.floor(frame / 5);

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "contrast(1.09) saturate(1.12) brightness(1.04)" }}>
        {children}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#0B3A4A", mixBlendMode: "screen", opacity: 0.12 + (1 - warmth) * 0.08 }} />
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse at 65% 30%, #FFB45C, transparent 70%)",
          mixBlendMode: "soft-light",
          opacity: warmth * 0.55,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 44%, transparent 50%, rgba(2,4,10,0.68) 100%)" }} />
      <AbsoluteFill
        style={{
          backgroundImage: `url(${grain})`,
          backgroundPosition: `${Math.floor(random(`gx${g}`) * 256)}px ${Math.floor(random(`gy${g}`) * 256)}px`,
          mixBlendMode: "overlay",
          opacity: 0.16,
        }}
      />
    </AbsoluteFill>
  );
};