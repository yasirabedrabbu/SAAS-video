export type Emotion =
  | "serious" | "curious" | "slower" | "leaning" | "whisper"
  | "confident" | "calm" | "warm" | "emphatic";

export interface ScriptLine {
  id: string;
  scene: 1 | 2 | 3 | 4 | 5 | 6;
  text: string;
  emotion: Emotion;
  emphasis: string[];
  /** Estimated seconds; used only when timing.json is absent. */
  start: number;
  end: number;
}

export const ESTIMATED_SPEECH_END = 46.8;

export const SCRIPT: ScriptLine[] = [
  { id: "l1", scene: 1, emotion: "serious", start: 0.3, end: 3.7, emphasis: ["second", "meter."],
    text: "Your software bill is about to get a second meter." },
  { id: "l2", scene: 2, emotion: "curious", start: 4.6, end: 9.6, emphasis: ["one"],
    text: "For years, the deal was simple. One person, one seat, one fee." },
  { id: "l3", scene: 2, emotion: "slower", start: 10.0, end: 13.6, emphasis: ["worker...", "person?"],
    text: "But what if the worker... isn't a person?" },
  { id: "l4", scene: 3, emotion: "leaning", start: 14.3, end: 17.4, emphasis: ["price"],
    text: "Salesforce has already put a price on it." },
  { id: "l5", scene: 3, emotion: "whisper", start: 17.7, end: 19.8, emphasis: ["month."],
    text: "And it's not per month." },
  { id: "l6", scene: 4, emotion: "curious", start: 20.5, end: 22.4, emphasis: ["paying"],
    text: "So what are you paying for now?" },
  { id: "l7", scene: 4, emotion: "curious", start: 22.6, end: 23.5, emphasis: ["person?"],
    text: "A person?" },
  { id: "l8", scene: 4, emotion: "curious", start: 24.3, end: 27.0, emphasis: ["move", "machine"],
    text: "Or every move a machine makes?" },
  { id: "l9", scene: 5, emotion: "confident", start: 27.7, end: 34.6, emphasis: ["one", "ten", "February", "2027."],
    text: "For company-wide AI agents, it's one or ten cents per action, from February 2027." },
  { id: "l10", scene: 5, emotion: "calm", start: 35.0, end: 38.1, emphasis: ["company."],
    text: "The seat isn't dead. It just got company." },
  { id: "l11", scene: 6, emotion: "warm", start: 38.8, end: 41.5, emphasis: ["one", "thing."],
    text: "Before you buy software, ask one thing." },
  { id: "l12", scene: 6, emotion: "emphatic", start: 41.8, end: 44.7, emphasis: ["harder?"],
    text: "What happens to the bill when it works harder?" },
  { id: "l13", scene: 6, emotion: "warm", start: 45.5, end: 46.8, emphasis: ["CoDesign", "Forge."],
    text: "CoDesign Forge." },
];