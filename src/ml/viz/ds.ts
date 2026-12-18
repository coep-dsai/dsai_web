import { gauss } from '../../lib/math';

export interface KPoint {
  x: number;
  y: number;
  k: number;
}

/** k-means (Lloyd's algorithm), one assign + update step at a time. */
export class KMeans {
  pts: KPoint[] = [];
  C: { x: number; y: number }[] = [];
  it = 0;
  done = false;
  constructor(
    public k = 3,
    private rand: () => number = Math.random,
  ) {}

  /** Fresh data: 3–4 Gaussian blobs of 40 points, centroids seeded from random points. */
  reset(): void {
    const r = this.rand;
    this.pts = [];
    const nb = 3 + Math.floor(r() * 2);
    for (let b = 0; b < nb; b++) {
      const cx = 0.15 + r() * 0.7;
      const cy = 0.15 + r() * 0.7;
      for (let i = 0; i < 40; i++) this.pts.push({ x: cx + gauss(r) * 0.06, y: cy + gauss(r) * 0.06, k: -1 });
    }
    this.C = [];
    for (let k = 0; k < this.k; k++) {
      const p = this.pts[Math.floor(r() * this.pts.length)];
      this.C.push({ x: p.x, y: p.y });
    }
    this.it = 0;
    this.done = false;
  }

  step(): void {
    let changed = false;
    for (const p of this.pts) {
      let bk = 0;
      let bd = 1e9;
      this.C.forEach((c, k) => {
        const d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
        if (d < bd) {
          bd = d;
          bk = k;
        }
      });
      if (p.k !== bk) changed = true;
      p.k = bk;
    }
    this.C = this.C.map((c, k) => {
      const m = this.pts.filter((p) => p.k === k);
      return m.length ? { x: m.reduce((a, p) => a + p.x, 0) / m.length, y: m.reduce((a, p) => a + p.y, 0) / m.length } : c;
    });
    this.it++;
    if (!changed) this.done = true;
  }
}

export function createDsViz() {
  const km = new KMeans();
  km.reset();
  let acc = 0;
  let hold = 0;
  const INK = '#0A0A0A';
  /** Reduced motion: run k-means to convergence and keep showing that result. */
  const settle = () => {
    for (let i = 0; i < 100 && !km.done; i++) km.step();
    hold = 0;
  };
  const draw = (ctx: CanvasRenderingContext2D, w: number, h: number, _t: number, dt: number) => {
    if (km.done) {
      hold += dt;
      if (hold > 2.2) {
        hold = 0;
        km.reset();
      }
    } else {
      acc += dt;
      if (acc > 0.7) {
        acc = 0;
        km.step();
      }
    }
    const X = (x: number) => 8 + x * (w - 16);
    const Y = (y: number) => 22 + y * (h - 30);
    ctx.strokeStyle = INK;
    ctx.fillStyle = INK;
    ctx.lineWidth = 1.3;
    for (const p of km.pts) {
      const x = X(p.x);
      const y = Y(p.y);
      if (p.k === 0) {
        ctx.beginPath();
        ctx.arc(x, y, 3.5, 0, 6.2832);
        ctx.fill();
      } else if (p.k === 1) {
        ctx.beginPath();
        ctx.arc(x, y, 3.5, 0, 6.2832);
        ctx.stroke();
      } else if (p.k === 2) ctx.strokeRect(x - 3, y - 3, 6, 6);
      else {
        ctx.globalAlpha = 0.4;
        ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
        ctx.globalAlpha = 1;
      }
    }
    km.C.forEach((c) => {
      const x = X(c.x);
      const y = Y(c.y);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, 6.2832);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 5, y - 5);
      ctx.lineTo(x + 5, y + 5);
      ctx.moveTo(x + 5, y - 5);
      ctx.lineTo(x - 5, y + 5);
      ctx.stroke();
      ctx.lineWidth = 1.3;
      ctx.fillStyle = INK;
    });
    ctx.font = '12px "IBM Plex Mono", monospace';
    ctx.fillText('k = 3   iteration ' + km.it + (km.done ? '   converged' : ''), 8, 14);
  };
  return { draw, settle };
}
