# dsai_web

Landing page for **DSAI, the Data Science & AI Club of COEP Technological University, Pune**.
Vite + React + TypeScript, plain CSS, no UI/animation/ML libraries: every visual is hand-written
Canvas 2D and every model trains in the browser.

```bash
npm install
npm run dev       # local dev server
npm test          # Vitest unit tests for src/ml
npm run build     # type-check + production build to dist/
```

## Layout

| Path | What |
| --- | --- |
| `src/components/` | One component per page section (`Hero`, `LearningPath`, `Fields`, `Playground`, `Projects`, `Team`, `Faq`, `Join`, `Footer`, …) |
| `src/hero/` | Hero scene: particles → network → DS·AI wordmark (`scene.ts`, `useHeroCanvas.ts`, `drawNet.ts`) |
| `src/ml/` | The models and algorithms (`net.ts`, `mlp.ts`, `shapes.ts`, `split.ts`, `viz/*.ts`) plus `ml.test.ts` |
| `src/lib/loop.ts` | The single `requestAnimationFrame` loop all canvases share (`useFrame`) |
| `src/config/content.ts` | Page copy: stats, steps, projects, FAQ, photos |
| `src/config/links.ts` | All external links (GitHub, blog, socials, join form, community group) |
| `src/styles/` | `global.css` (colour tokens as CSS variables) and `fonts.css` |
| `src/assets/fonts/` | Self-hosted woff2 fonts: Chakra Petch, IBM Plex Sans, IBM Plex Mono (SIL OFL) |
| `public/assets/` | Logos (unchanged) and event photos (AVIF/WebP/JPEG at 640 and 1200 px) |
| `.env` | `VITE_SITE_URL`: production URL for the canonical and Open Graph tags |

The previous static site (Bootstrap/jQuery pages) was removed; it is still in git history at commit `2b0318b`.
