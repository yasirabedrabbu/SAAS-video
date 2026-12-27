import React from "react";
import { AbsoluteFill } from "remotion";
import { Timeline } from "../data/timing";
import { FONTS } from "../fonts";
import { COLORS, SAFE } from "../theme";
import { useTime } from "../utils/useTime";
import { easeOutExpo, progress } from "../utils/anim";

const MAX_WORDS = 5;

export const Captions: React.FC<{ timeline: Timeline }> = ({ timeline }) => {
  const time = useTime();
  // The last line is the end card, so it gets no caption.
  const line = timeline.lines.find(
    (l) => l.id !== "l13" && time >= l.start - 0.05 && time < l.end + 0.35,
  );
  if (!line) return null;

  const chunks = Array.from(
    { length: Math.ceil(line.words.length / MAX_WORDS) },
    (_, i) => line.words.slice(i * MAX_WORDS, (i + 1) * MAX_WORDS),
  );
  const chunk = [...chunks].reverse().find((c) => time >= c[0].start - 0.05) ?? chunks[0];
  const enter = progress(time, chunk[0].start - 0.05, chunk[0].start + 0.2, easeOutExpo);
  const whisper = line.emotion === "whisper";

  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", padding: `0 ${SAFE.side}px ${SAFE.bottom}px` }}>
      <div
        style={{
          display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "8px 24px",
          fontFamily: FONTS.body, fontWeight: 700, fontSize: whisper ? 62 : 76, lineHeight: 1.2,
          fontStyle: whisper ? "italic" : "normal",
          opacity: enter, transform: `translateY(${(1 - enter) * 30}px)`,
          textShadow: "0 4px 28px rgba(0,0,0,0.9)",
        }}
      >
        {chunk.map((w, i) => {
          const spoken = time >= w.start;
          const strong = line.emphasis.includes(w.text);
          return (
            <span key={`${line.id}-${i}`} style={{ color: spoken && strong ? COLORS.ember : COLORS.paper, opacity: spoken ? 1 : 0.4 }}>
              {w.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};