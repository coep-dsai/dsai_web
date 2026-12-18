import { gauss, rng } from '../../lib/math';

/** Cosine noise schedule: ᾱ(t) for t in [0, 1]. */
export const alphaBar = (t: number) => Math.cos((t * Math.PI) / 2) ** 2;

/** Generative AI tile: a spiral re-emerging from noise, x_t = √ᾱ·x₀ + √(1-ᾱ)·ε. */
export function createGenViz() {
  const r4 = rng(14);
  const x0: [number, number][] = [];
  const noise: [number, number][] = [];
  for (let i = 0; i < 380; i++) {
    const u = i / 380;
    const an = u * 6.2832 * 3;
    const rr = 0.15 + u * 0.75;
    x0.push([Math.cos(an) * rr, Math.sin(an) * rr]);
    noise.push([gauss(r4), gauss(r4)]);
  }
  return (ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => {
    const cyc = (t * 0.16) % 1;
    const tt = cyc < 0.55 ? 1 - cyc / 0.55 : 0;
    const abar = alphaBar(tt);
    const a = Math.sqrt(abar);
    const b = Math.sqrt(1 - abar);
    const X = (x: number) => w / 2 + x * Math.min(w, h) * 0.36;
    const Y = (y: number) => h / 2 + 12 + y * Math.min(w, h) * 0.36;
    ctx.fillStyle = '#0A0A0A';
    for (let i = 0; i < x0.length; i++)
      ctx.fillRect(X(a * x0[i][0] + b * noise[i][0] * 0.55) - 1.3, Y(a * x0[i][1] + b * noise[i][1] * 0.55) - 1.3, 2.6, 2.6);
    ctx.font = '12px "IBM Plex Mono", monospace';
    ctx.fillText('step ' + Math.round(tt * 1000) + ' of 1000', 6, 16);
  };
}
