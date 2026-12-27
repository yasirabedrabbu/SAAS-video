import { mkdirSync, writeFileSync } from "node:fs";

const SR = 48000;
let seed = 7;
const noise = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed / 2147483647) * 2 - 1;
};
const sine = (f, t) => Math.sin(2 * Math.PI * f * t);

const write = (name, seconds, fn) => {
  const n = Math.floor(seconds * SR);
  const buf = Buffer.alloc(44 + n * 2);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + n * 2, 4);
  buf.write("WAVEfmt ", 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(n * 2, 40);
  let low = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    low += 0.04 * (noise() - low);
    const edge = Math.min(1, t / 0.004, (seconds - t) / 0.02);
    const v = Math.max(-1, Math.min(1, fn(t, t / seconds, low) * edge));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  writeFileSync(`public/sfx/${name}.wav`, buf);
};

mkdirSync("public/sfx", { recursive: true });
write("hum", 4, (t, p) => (sine(55, t) + 0.5 * sine(82.5, t)) * 0.4 * Math.sin(Math.PI * p));
write("thunk", 0.6, (t) => sine(70, t) * Math.exp(-t * 9) + noise() * Math.exp(-t * 80) * 0.4);
write("tick", 0.09, (t) => sine(2100, t) * Math.exp(-t * 70));
write("whoosh", 0.5, (t, p, low) => low * 4 * Math.sin(Math.PI * p) ** 2);
write("flutter", 1.6, (t, p) => noise() * 0.4 * Math.max(0, sine(14, t)) ** 4 * (1 - p));
write("pad", 4, (t, p) => (sine(220, t) + sine(277.18, t) + sine(329.63, t)) * 0.2 * Math.sin(Math.PI * p));
write("riser", 2, (t, p, low) => (sine(200 + 250 * p, t) * 0.3 + low * 2) * p * p);
write("hit", 1.8, (t) => (sine(48, t) + 0.4 * sine(96, t)) * Math.exp(-t * 3) * 0.7 + noise() * Math.exp(-t * 30) * 0.3);
console.log("SFX written to public/sfx");