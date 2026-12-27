declare const process: { env: Record<string, string | undefined> };

export const VIDEO = {
  width: 1440,
  height: 2560,
  fps: Number(process.env.REMOTION_FPS || 120),
};

export const COLORS = {
  obsidian: "#07080C",
  graphite: "#161A22",
  ember: "#FF5A1F",
  crimson: "#E11D48",
  gold: "#FFB45C",
  ice: "#8FD3FF",
  paper: "#F5F1EA",
} as const;

// Keeps text clear of mobile app interface elements.
export const SAFE = { top: 220, bottom: 460, side: 110 } as const;