import { useEffect, useState } from "react";
import { continueRender, delayRender } from "remotion";
import { loadFont as loadSpace } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";

const space = loadSpace("normal", { weights: ["500", "700"], subsets: ["latin"] });
const inter = loadInter("normal", { weights: ["500", "700"], subsets: ["latin"] });
const mono = loadMono("normal", { weights: ["700"], subsets: ["latin"] });

export const FONTS = {
  display: space.fontFamily,
  body: inter.fontFamily,
  mono: mono.fontFamily,
};

/** Canvas textures must not be drawn before the fonts are ready. */
export const useFontsReady = () => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("Loading fonts"));
  useEffect(() => {
    Promise.all([space.waitUntilDone(), inter.waitUntilDone(), mono.waitUntilDone()])
      .then(() => {
        setReady(true);
        continueRender(handle);
      });
  }, [handle]);
  return ready;
};