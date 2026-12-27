import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setCodec("h264");
Config.setCrf(18);
Config.setPixelFormat("yuv420p");
// GPU machines use "angle". CI overrides this with --gl=swangle.
Config.setChromiumOpenGlRenderer("angle");
Config.setConcurrency(2);
Config.setDelayRenderTimeoutInMilliseconds(120000);