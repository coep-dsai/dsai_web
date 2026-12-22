import { argmax, gauss, rng } from '../lib/math';

/**
 * "Draw a shape": a 258 → 32 → 3 MLP (tanh hidden, softmax output) trained in the
 * browser on computer-drawn circles, squares and triangles.
 */
export const SHAPE_NAMES = ['circle', 'square', 'triangle'];
/** A random hand-drawn-looking circle (k=0), square (1) or triangle (2). */
export function shapeStrokes(k, r) {
  const jitter = (scale) => (r() * 2 - 1) * scale;
  const angle = r() < 0.5 ? jitter(0.16) : r() * 2 * Math.PI;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const aspect = 0.6 + r() * 0.85;
  const skew = jitter(0.18);
  const point = (x, y) => {
    x = x * aspect + y * skew;
    return [x * c - y * s, x * s + y * c];
  };

  if (k === 0) {
    // A hand-drawn loop can wobble, stop short or cross its starting point.
    const start = r() * 2 * Math.PI;
    const sweep = (1 + jitter(0.10)) * 2 * Math.PI;
    const wobble = jitter(0.08);
    const circle = [];
    for (let i = 0; i <= 40; i++) {
      const t = start + (sweep * i) / 40;
      const radius = 1 + wobble * Math.sin(3 * t) + jitter(0.025);
      circle.push(point(radius * Math.cos(t), radius * Math.sin(t)));
    }
    return [circle];
  }

  const corners =
    k === 1
      ? [[-1, -1], [1, -1], [1, 1], [-1, 1]]
      : [[jitter(0.95), -1], [1, 1], [-1, 1]];
  const vertices = corners.map(([x, y]) => [x + jitter(0.15), y + jitter(0.15)]);
  const separate = r() < 0.45;
  const strokes = vertices.map(([x, y], i) => {
    const [endX, endY] = vertices[(i + 1) % vertices.length];
    const bend = jitter(0.09);
    const start = separate ? jitter(0.09) : 0;
    const end = separate ? 1 + jitter(0.09) : 1;
    const side = [];
    for (let j = 0; j <= 10; j++) {
      const t = start + ((end - start) * j) / 10;
      const curve = bend * Math.sin(Math.PI * t);
      side.push(point(
        x + (endX - x) * t - (endY - y) * curve + jitter(0.02),
        y + (endY - y) * t + (endX - x) * curve + jitter(0.02),
      ));
    }
    return side;
  });
  return separate ? strokes : [strokes.flat()];
}

/**
 * Rasterise strokes the way the reference does on a 64×64 canvas (fit to a 48px box,
 * centred, 5px round-capped line), then average 4×4 blocks down to 16×16.
 * Written in plain JavaScript so it runs in tests without a canvas.
 */
export function rasterize(strokes) {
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
  const seg = (ax, ay, bx, by) => {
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

// A tap far from a shape can otherwise shrink it to a few pixels. Retain
// individual sides, even when the user lifted their pen between corners.
function cleanStrokes(strokes) {
  const lengths = strokes.map((stroke) => {
    let length = 0;
    for (let i = 1; i < stroke.length; i++) {
      const [x, y] = stroke[i];
      length += Math.hypot(x - stroke[i - 1][0], y - stroke[i - 1][1]);
    }
    return length;
  });
  const longest = Math.max(0, ...lengths);
  // If one stroke is a nearly closed loop, classify that outline on its
  // own. Otherwise keep the separate edges of a multi-stroke drawing.
  const loop = strokes[lengths.indexOf(longest)];
  if (longest > 0 && strokes.length > 1) {
    const [x, y] = loop[0];
    const [endX, endY] = loop.at(-1);
    if (Math.hypot(x - endX, y - endY) < longest * 0.1) {
      return { drawing: [loop], ink: longest };
    }
  }
  let ink = 0;
  const drawing = strokes.filter((_, i) => {
    if (lengths[i] < longest * 0.08) return false;
    ink += lengths[i];
    return true;
  });
  return { drawing, ink };
}

// Look at the drawing from 32 directions. Keeping just the furthest point
// in each direction gives a small, ordered approximation of its convex hull.
const directions = Array.from({ length: 32 }, (_, i) => {
  const angle = (2 * Math.PI * i) / 32;
  return [Math.cos(angle), Math.sin(angle)];
});

function outline(points) {
  const hull = [];
  for (const [dx, dy] of directions) {
    let max = -Infinity;
    let best;
    for (const p of points) {
      const score = p[0] * dx + p[1] * dy;
      if (score > max) {
        max = score;
        best = p;
      }
    }
    if (best && best !== hull.at(-1)) hull.push(best);
  }
  return hull;
}

// How much of the outline fits inside three or four corners? Area ratios
// stay stable when someone rotates, stretches or tilts a shape.
function cornerFeatures(hull, ink) {
  let area = 0;
  let perimeter = 0;
  let triangle = 0;
  let quad = 0;
  for (let i = 0; i < hull.length; i++) {
    const [x, y] = hull[i];
    const next = hull[(i + 1) % hull.length];
    area += x * next[1] - y * next[0];
    perimeter += Math.hypot(next[0] - x, next[1] - y);

    // The largest triangles on opposite sides of a diagonal form the
    // largest quadrilateral for that diagonal. All areas here are doubled.
    for (let j = i + 1; j < hull.length; j++) {
      const dx = hull[j][0] - x;
      const dy = hull[j][1] - y;
      let left = 0;
      let right = 0;
      for (const p of hull) {
        const cross = dx * (p[1] - y) - dy * (p[0] - x);
        left = Math.max(left, cross);
        right = Math.max(right, -cross);
      }
      triangle = Math.max(triangle, left, right);
      quad = Math.max(quad, left + right);
    }
  }

  // Two sides of a triangle also have a triangular hull. Wait for most
  // of the outline, and ignore dots and nearly straight lines.
  if (ink < 0.72 * perimeter || area <= 0.025 * perimeter * perimeter) return null;
  // Centre and scale the two ratios so they have a useful influence
  // alongside the 256 pixel values. The model still learns the decision.
  return [(triangle / area - 0.6) * 15, (quad / area - 0.8) * 20];
}

const INPUTS = 256 + 2;

export function shapeInput(strokes) {
  const { drawing, ink } = cleanStrokes(strokes);
  const features = cornerFeatures(outline(drawing.flat()), ink);
  if (!features) return null;
  const input = new Float32Array(INPUTS);
  input.set(rasterize(drawing));
  input.set(features, 256);
  return input;
}

export const SHAPE_EPOCHS = 12;
export class ShapeTrainer {
  N;
  data;
  test;
  epoch = 0;
  idx = 0;
  acc = 0;
  done = false;
  constructor(seed = 77) {
    const r = rng(seed);
    this.shuffle = rng(seed + 1);
    const g = () => gauss(r);
    this.N = {
      W1: Float64Array.from(
        {
          length: 32 * INPUTS,
        },
        () => g() * 0.08,
      ),
      b1: new Float64Array(32),
      W2: Float64Array.from(
        {
          length: 96,
        },
        () => g() * 0.25,
      ),
      b2: new Float64Array(3),
    };
    this.data = [];
    this.test = [];
    this.random = r;
  }
  fwd(x) {
    const N = this.N;
    const h = new Array(32);
    const o = [0, 0, 0];
    for (let j = 0; j < 32; j++) {
      let s = N.b1[j];
      const off = j * INPUTS;
      for (let i = 0; i < INPUTS; i++) if (x[i]) s += N.W1[off + i] * x[i];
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
    return {
      h,
      p: e.map((v) => v / z),
    };
  }
  evaluate() {
    let ok = 0;
    this.test.forEach(([tx, ty]) => {
      if (argmax(this.fwd(tx).p) === ty) ok++;
    });
    return ok / this.test.length;
  }

  /** Generate examples and train within the same per-frame time budget. */
  train(budgetMs, now = () => performance.now(), shuffle = this.shuffle) {
    if (this.done) return;
    const N = this.N;
    const t0 = now();
    const lr = 0.03;
    const d1 = new Array(32);
    while (now() - t0 < budgetMs) {
      if (this.test.length < 150) {
        const k = (this.data.length + this.test.length) % 3;
        const input = shapeInput(shapeStrokes(k, this.random));
        if (input) (this.data.length < 900 ? this.data : this.test).push([input, k]);
        continue;
      }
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
        const off = j * INPUTS;
        const gg = lr * d1[j];
        for (let i = 0; i < INPUTS; i++) if (x[i]) N.W1[off + i] -= gg * x[i];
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

  /** Train to completion in one go for tests. */
  trainAll(shuffle = this.shuffle) {
    while (!this.done) this.train(1e9, () => 0, shuffle);
  }
}
