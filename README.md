# The Second Meter

A 9:16 cinematic 3D video about per-action software pricing, built with Remotion and React Three Fiber for CoDesign Forge.

- Output: 1440×2560, 120 FPS (plus a 60 FPS upload copy)
- Voice-over: `public/audio/Saas_Voice.mp3`

## Setup

```bash
npm ci
npm run sfx
npm run dev
```

## Commands

| Command | Purpose |
|---|---|
| `npm run typecheck` | Check TypeScript |
| `npm run still` | Render one test frame |
| `npm run preview:render` | Low-resolution preview |
| `npm run render` | Full local render |

## Word sync (optional)

```bash
pip install faster-whisper
python scripts/align.py
```

## Render on GitHub

Open **Actions → Render video → Run workflow**, then download the **final-video** artifact.