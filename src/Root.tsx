import React from "react";
import { CalculateMetadataFunction, Composition, staticFile } from "remotion";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import { buildTimeline, Timeline, Word } from "./data/timing";
import { VIDEO } from "./theme";
import { Video } from "./Video";

export type VideoProps = { timeline: Timeline };

const loadAligned = async (): Promise<Word[] | null> => {
  try {
    const res = await fetch(staticFile("audio/timing.json"));
    if (!res.ok) return null;
    const json = (await res.json()) as { words: Word[] };
    return json.words;
  } catch {
    return null;
  }
};

const calculateMetadata: CalculateMetadataFunction<VideoProps> = async () => {
  const audioSeconds = await getAudioDurationInSeconds(
    staticFile("audio/Saas_Voice.mp3"),
  );
  const timeline = buildTimeline(audioSeconds, await loadAligned());
  return {
    durationInFrames: Math.ceil(timeline.duration * VIDEO.fps),
    props: { timeline },
  };
};

export const Root: React.FC = () => (
  <Composition
    id="SecondMeter"
    component={Video}
    width={VIDEO.width}
    height={VIDEO.height}
    fps={VIDEO.fps}
    durationInFrames={VIDEO.fps * 48}
    defaultProps={{ timeline: buildTimeline(47.2, null) }}
    calculateMetadata={calculateMetadata}
  />
);