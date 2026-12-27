import { Easing, interpolate, random } from "remotion";

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Eased 0..1 progress between two times in seconds. */
export const progress = (
  time: number,
  from: number,
  to: number,
  easing: (t: number) => number = Easing.bezier(0.65, 0, 0.35, 1),
) =>
  interpolate(time, [from, Math.max(to, from + 0.001)], [0, 1], {
    easing,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

export const easeOutBack = Easing.bezier(0.34, 1.56, 0.64, 1);
export const easeOutExpo = Easing.bezier(0.16, 1, 0.3, 1);

/** Deterministic smooth noise in -1..1, safe for parallel rendering. */
export const noise1D = (seed: string, x: number) => {
  const i = Math.floor(x);
  const f = x - i;
  const a = random(`${seed}-${i}`);
  const b = random(`${seed}-${i + 1}`);
  return lerp(a, b, f * f * (3 - 2 * f)) * 2 - 1;
};