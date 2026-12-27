import React from "react";
import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import { Timeline } from "../data/timing";
import { getActionTimes } from "../scenes/actions";
import { getLine } from "../scenes/shared";

export const SoundDesign: React.FC<{ timeline: Timeline }> = ({ timeline }) => {
  const { fps } = useVideoConfig();
  const word = (id: string, i: number) => getLine(timeline, id).words[i].start;
  const brand = getLine(timeline, "l13").start;

  const cues: [string, number, number][] = [
    ["hum", 0, 0.18],
    ["thunk", word("l1", 9), 0.5],
    ["tick", word("l2", 6), 0.3],
    ["tick", word("l2", 8), 0.3],
    ["tick", word("l2", 10), 0.3],
    ["flutter", word("l5", 0), 0.18],
    ["pad", getLine(timeline, "l10").start, 0.2],
    ["riser", Math.max(0, brand - 2), 0.25],
    ["hit", brand, 0.55],
    ...getActionTimes(timeline).map((t): [string, number, number] => ["tick", t, 0.22]),
    ...timeline.scenes.slice(1).map((s): [string, number, number] => ["whoosh", Math.max(0, s.start - 0.2), 0.2]),
  ];

  return (
    <>
      <Audio src={staticFile("audio/Saas_Voice.mp3")} />
      {cues.map(([name, at, volume], i) => (
        <Sequence key={i} from={Math.round(at * fps)}>
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />
        </Sequence>
      ))}
    </>
  );
};