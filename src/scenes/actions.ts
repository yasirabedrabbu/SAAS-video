import { Timeline } from "../data/timing";
import { getLine, getSpan } from "./shared";

/** Accelerating machine actions. Shared by the visuals and the sound effects. */
export const getActionTimes = (timeline: Timeline): number[] => {
  const move = getLine(timeline, "l8").words[2].start;
  const end = getSpan(timeline, 4).end;
  const times: number[] = [];
  let gap = 0.55;
  for (let t = move; t < end - 0.1; t += gap) {
    times.push(t);
    gap = Math.max(0.12, gap * 0.82);
  }
  return times;
};