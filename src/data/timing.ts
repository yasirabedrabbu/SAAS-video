import { ESTIMATED_SPEECH_END, SCRIPT, ScriptLine } from "./script";

export interface Word { text: string; start: number; end: number; }
export interface TimedLine extends ScriptLine { words: Word[]; }
export interface SceneSpan { scene: number; start: number; end: number; }
export interface Timeline {
  duration: number;
  lines: TimedLine[];
  scenes: SceneSpan[];
}

const TAIL_SECONDS = 1.2;

/** `aligned` holds one entry per script word, in script order. */
export const buildTimeline = (
  audioSeconds: number,
  aligned: Word[] | null,
): Timeline => {
  const total = SCRIPT.reduce((n, l) => n + l.text.split(/\s+/).length, 0);
  const useAligned = aligned !== null && aligned.length === total;
  // The last estimate assumes about 0.4 s of trailing room in the file.
  const scale = audioSeconds / (ESTIMATED_SPEECH_END + 0.4);
  let cursor = 0;

  const lines: TimedLine[] = SCRIPT.map((line) => {
    const tokens = line.text.split(/\s+/);
    if (useAligned) {
      const words = aligned.slice(cursor, cursor + tokens.length);
      cursor += tokens.length;
      return { ...line, words, start: words[0].start, end: words[words.length - 1].end };
    }
    const start = line.start * scale;
    const end = line.end * scale;
    const chars = tokens.reduce((n, t) => n + t.length + 1, 0);
    let t = start;
    const words = tokens.map((text) => {
      const length = ((end - start) * (text.length + 1)) / chars;
      const word = { text, start: t, end: t + length };
      t += length;
      return word;
    });
    return { ...line, words, start, end };
  });

  const duration = audioSeconds + TAIL_SECONDS;
  const starts = [1, 2, 3, 4, 5, 6].map((s) =>
    s === 1 ? 0 : Math.max(0, lines.find((l) => l.scene === s)!.start - 0.3),
  );
  const scenes = starts.map((start, i) => ({
    scene: i + 1,
    start,
    end: i === 5 ? duration : starts[i + 1],
  }));

  return { duration, lines, scenes };
};