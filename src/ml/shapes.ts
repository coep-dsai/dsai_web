import { argmax, gauss, rng, type Rng } from '../lib/math';

/**
 * "Draw a shape": a 256 → 32 → 3 MLP (tanh hidden, softmax output) trained in the
 * browser on computer-drawn circles, squares and triangles.
 */
export const SHAPE_NAMES = ['circle', 'square', 'triangle'] as const;
export type Pt = [number, number];
export type Strokes = Pt[][];

/** A random hand-drawn-looking circle (k=0), square (1) or triangle (2) in roughly [-1.3, 1.3]². */
export function shapeStrokes(k: number, r: Rng): Strokes {
  const pts: Pt[] = [];
  const rot = r() * 6.2832;
  const ax = 0.75 + r() * 0.5;
  const j = () => (r() - 0.5) * 0.06;
  if (k === 0) {
    const n = 44;
    const end = 6.2832 * (1.0 + r() * 0.1);
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * end;
      pts.push([Math.cos(t) * ax + j(), Math.sin(t) + j()]);
    }
  } else {
    const base: Pt[] = k === 1 ? [[-1, -1], [1, -1], [1, 1], [-1, 1]] : [[0, -1.1], [1, 0.75], [-1, 0.75]];
    const V = base.map(([x, y]) => [x * ax + j() * 2, y + j() * 2] as Pt);
    for (let e = 0; e < V.length; e++) {
      const A = V[e];
      const B = V[(e + 1) % V.length];
      for (let q = 0; q < 12; q++) {
        const t = q / 12;
        pts.push([A[0] + (B[0] - A[0]) * t + j() * 0.5, A[1] + (B[1] - A[1]) * t + j() * 0.5]);
      }
    }
    pts.push([V[0][0], V[0][1]]);
  }
  const c = Math.cos(rot);
  const sn = Math.sin(rot);
  return [pts.map(([x, y]) => [x * c - y * sn, x * sn + y * c] as Pt)];
}

/**
 * Rasterise strokes the way the reference does on a 64×64 canvas (fit to a 48px box,
 * centred, 5px round-capped line), then average 4×4 blocks down to 16×16.
 * Written in plain TypeScript so it runs in tests without a canvas.
 */
export function rasterize(strokes: Strokes): Float32Array {
  let x0 = 1e9;
  let y0 = 1e9;
  let x1 = -1e9;
  let y1 = -1e9;
  strokes.forEach((st) =>
    st.forEach(([x, y]) => {
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }),
  );
  const sz = Math.max(x1 - x0, y1 - y0) || 1;
  const sc = 48 / sz;
  const ox = 32 - ((x0 + x1) / 2) * sc;
  const oy = 32 - ((y0 + y1) / 2) * sc;
  const big = new Float32Array(64 * 64);
  const R = 2.5;
  const seg = (ax: number, ay: number, bx: number, by: number) => {
    const minX = Math.max(0, Math.floor(Math.min(ax, bx) - R - 1));
    const maxX = Math.min(63, Math.ceil(Math.max(ax, bx) + R + 1));
    const minY = Math.max(0, Math.floor(Math.min(ay, by) - R - 1));
    const maxY = Math.min(63, Math.ceil(Math.max(ay, by) + R + 1));
    const dx = bx - ax;
    const dy = by - ay;
    const len2 = dx * dx + dy * dy;
    for (let py = minY; py <= maxY; py++)
      for (let px = minX; px <= maxX; px++) {
        const cx = px + 0.5;
        const cy = py + 0.5;
        let t = len2 ? ((cx - ax) * dx + (cy - ay) * dy) / len2 : 0;
        t = Math.max(0, Math.min(1, t));
        const d = Math.hypot(cx - (ax + dx * t), cy - (ay + dy * t));
        const cov = Math.max(0, Math.min(1, R + 0.5 - d));
        const k = py * 64 + px;
        if (cov > big[k]) big[k] = cov;
      }
  };
  strokes.forEach((st) => {
    for (let i = 0; i < st.length; i++) {
      const a = st[Math.max(0, i - 1)];
      const b = st[i];
      seg(a[0] * sc + ox, a[1] * sc + oy, b[0] * sc + ox, b[1] * sc + oy);
    }
  });
  const out = new Float32Array(256);
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      let s = 0;
      for (let jj = 0; jj < 4; jj++) for (let ii = 0; ii < 4; ii++) s += big[(y * 4 + jj) * 64 + x * 4 + ii];
      out[y * 16 + x] = Math.min(1, (s / 16) * 1.6);
    }
  return out;
}

export interface ShapeNet {
  W1: Float64Array;
  b1: Float64Array;
  W2: Float64Array;
  b2: Float64Array;
}

export interface ShapeFwd {
  h: number[];
  p: number[];
}

export type Sample = [Float32Array, number];

export const SHAPE_EPOCHS = 12;

export class ShapeTrainer {
  N: ShapeNet;
  data: Sample[];
  test: Sample[];
  epoch = 0;
  idx = 0;
  acc = 0;
  done = false;

  constructor(seed = 77) {
    const r = rng(seed);
    const g = () => gauss(r);
    this.N = {
      W1: Float64Array.from({ length: 32 * 256 }, () => g() * 0.08),
      b1: new Float64Array(32),
      W2: Float64Array.from({ length: 96 }, () => g() * 0.25),
      b2: new Float64Array(3),
    };
    this.data = [];
    this.test = [];
    for (let i = 0; i < 1050; i++) {
      const k = i % 3;
      (i < 900 ? this.data : this.test).push([rasterize(shapeStrokes(k, r)), k]);
    }
  }

  fwd(x: ArrayLike<number>): ShapeFwd {
    const N = this.N;
    const h = new Array<number>(32);
    const o = [0, 0, 0];
    for (let j = 0; j < 32; j++) {
      let s = N.b1[j];
      const off = j * 256;
      for (let i = 0; i < 256; i++) if (x[i]) s += N.W1[off + i] * x[i];
      h[j] = Math.tanh(s);
    }
    for (let k = 0; k < 3; k++) {
      let s = N.b2[k];
      for (let j = 0; j < 32; j++) s += N.W2[k * 32 + j] * h[j];
      o[k] = s;
    }
    const m = Math.max(...o);
    const e = o.map((v) => Math.exp(v - m));
    const z = e[0] + e[1] + e[2];
    return { h, p: e.map((v) => v / z) };
  }

  evaluate(): number {
    let ok = 0;
    this.test.forEach(([tx, ty]) => {
      if (argmax(this.fwd(tx).p) === ty) ok++;
    });
    return ok / this.test.length;
  }

  /** Per-sample SGD for up to `budgetMs`, so training never blocks the page for long. */
  train(budgetMs: number, now: () => number = () => performance.now(), shuffle: () => number = Math.random): void {
    if (this.done) return;
    const N = this.N;
    const t0 = now();
    const lr = 0.03;
    const d1 = new Array<number>(32);
    while (now() - t0 < budgetMs) {
      const [x, y] = this.data[this.idx];
      const f = this.fwd(x);
      const h = f.h;
      const d2 = f.p.map((v, k) => v - (k === y ? 1 : 0));
      for (let j = 0; j < 32; j++) {
        let s = 0;
        for (let k = 0; k < 3; k++) s += N.W2[k * 32 + j] * d2[k];
        d1[j] = s * (1 - h[j] * h[j]);
      }
      for (let k = 0; k < 3; k++) {
        for (let j = 0; j < 32; j++) N.W2[k * 32 + j] -= lr * d2[k] * h[j];
        N.b2[k] -= lr * d2[k];
      }
      for (let j = 0; j < 32; j++) {
        const off = j * 256;
        const gg = lr * d1[j];
        for (let i = 0; i < 256; i++) if (x[i]) N.W1[off + i] -= gg * x[i];
        N.b1[j] -= gg;
      }
      if (++this.idx >= this.data.length) {
        this.idx = 0;
        this.epoch++;
        const D = this.data;
        for (let i = D.length - 1; i > 0; i--) {
          const k = Math.floor(shuffle() * (i + 1));
          [D[i], D[k]] = [D[k], D[i]];
        }
        this.acc = this.evaluate();
        if (this.epoch >= SHAPE_EPOCHS) {
          this.done = true;
          break;
        }
      }
    }
  }

  /** Train to completion in one go (used for reduced motion and in tests). */
  trainAll(shuffle: () => number = Math.random): void {
    while (!this.done) this.train(1e9, () => 0, shuffle);
  }
}
