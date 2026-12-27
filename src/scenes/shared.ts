import { Timeline, TimedLine } from "../data/timing";

export interface SceneProps {
  timeline: Timeline;
}

export const getLine = (timeline: Timeline, id: string): TimedLine => {
  const line = timeline.lines.find((l) => l.id === id);
  if (!line) throw new Error(`Missing script line: ${id}`);
  return line;
};

export const getSpan = (timeline: Timeline, scene: number) =>
  timeline.scenes[scene - 1];