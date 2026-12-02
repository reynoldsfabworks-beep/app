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
