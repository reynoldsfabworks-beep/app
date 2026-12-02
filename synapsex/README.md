# SynapseX

Single-page landing site for SynapseX, a neural-AI interface concept.
React + TypeScript + Vite + Tailwind CSS + Framer Motion.

This is a standalone app, separate from the Rotmaker Next.js app at the repo root.

```bash
cd synapsex
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs to synapsex/dist
```

- `src/components/Hero.tsx`: mouse-scrubbed hero video (horizontal, delta-based, seeks chained via `seeked`)
- `src/components/CinematicText.tsx`: scroll-driven 3D text
- `src/components/ScrambleIn.tsx`, `ScrambleText.tsx`: text scramble effects
- `src/components/videos.ts`: background video URLs

## Making it yours

**Name:** edit `src/site.ts` (brand name + copyright line). Other copy lives in the
section files under `src/components/`.

**Videos:** put files in `src/videos/` named `hero`, `cinematic`, `metrics`,
`technology` or `footer` (`.mp4`, `.webm` or `.mov`). Each replaces the matching
default; slots you leave empty keep the default. See `src/videos/README.md`.

Tips:
- Keep each file small (aim for under ~15 MB): 1080p, H.264 MP4, no audio track needed.
- The hero video is scrubbed by mouse movement. It scrubs smoothly only if it has
  frequent keyframes. Re-encode it with:

  ```bash
  ffmpeg -i input.mov -c:v libx264 -crf 23 -g 1 -an -movflags +faststart -vf scale=1920:-2 hero.mp4
  ```
- GitHub's web uploader takes files up to 25 MB; git pushes up to 100 MB.
