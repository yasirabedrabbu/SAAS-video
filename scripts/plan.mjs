import { appendFileSync } from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { selectComposition } from "@remotion/renderer";

const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const { durationInFrames } = await selectComposition({
  serveUrl,
  id: "SecondMeter",
  chromiumOptions: { gl: "swangle" },
});

const size = Math.ceil(durationInFrames / 20);
const include = [];
for (let start = 0, i = 0; start < durationInFrames; start += size, i++) {
  include.push({
    id: String(i).padStart(3, "0"),
    frames: `${start}-${Math.min(start + size, durationInFrames) - 1}`,
  });
}
appendFileSync(process.env.GITHUB_OUTPUT, `matrix=${JSON.stringify({ include })}\n`);
console.log(`${durationInFrames} frames in ${include.length} chunks`);