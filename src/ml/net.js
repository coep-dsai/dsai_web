import { gauss, rng } from '../lib/math';

/**
 * A small feed-forward network that runs real forward passes for display:
 * tanh hidden layers, softmax output (or sigmoid when there is one output).
 * Weights are fixed (seeded); inputs are re-sampled every cycle.
 */

export function makeNet(sizes, seed) {
  const r = rng(seed);
  const W = [];
  const B = [];
  for (let l = 0; l < sizes.length - 1; l++) {
    const nin = sizes[l];
    const nout = sizes[l + 1];
    const sc = Math.sqrt(2 / (nin + nout)) * 1.6;
    W.push(
      Array.from(
        {
          length: nin * nout,
        },
        () => gauss(r) * sc,
      ),
    );
    B.push(
      Array.from(
        {
          length: nout,
        },
        () => gauss(r) * 0.2,
      ),
    );
  }
  const net = {
    sizes,
    W,
    B,
    r,
    ph: sizes.length + 1,
    acts: [],
    prev: [],
    wmax: 0,
    manual: 0,
    cycle: 0,
  };
  W.forEach((m) => m.forEach((v) => (net.wmax = Math.max(net.wmax, Math.abs(v)))));
  fwd(net);
  fwd(net);
  return net;
}

/** Forward pass. Without `x`, samples inputs in {-1, -0.75, …, 1}. */
export function fwd(net, x) {
  const acts = [
    x ||
      Array.from(
        {
          length: net.sizes[0],
        },
        () => Math.round((net.r() * 2 - 1) * 4) / 4,
      ),
  ];
  for (let l = 0; l < net.W.length; l++) {
    const nin = net.sizes[l];
    const nout = net.sizes[l + 1];
    const a = acts[l];
    const z = [];
    for (let j = 0; j < nout; j++) {
      let v = net.B[l][j];
      for (let i = 0; i < nin; i++) v += net.W[l][j * nin + i] * a[i];
      z.push(v);
    }
    if (l < net.W.length - 1) acts.push(z.map(Math.tanh));
    else if (nout > 1) {
      const m = Math.max(...z);
      const e = z.map((v) => Math.exp(v - m));
      const s = e.reduce((p, q) => p + q, 0);
      acts.push(e.map((v) => v / s));
    } else acts.push([1 / (1 + Math.exp(-z[0]))]);
  }
  net.prev = net.acts.length ? net.acts : acts;
  net.acts = acts;
  net.cycle++;
}

/** Advance the forward-pass animation; start a new pass at the end of each cycle. */
export function tickNet(net, dt, still) {
  if (still) {
    net.ph = net.sizes.length + 1;
    return;
  }
  net.ph += dt * 1.5;
  const cyc = net.sizes.length - 1 + 1.8;
  if (net.ph >= cyc) {
    net.ph -= cyc;
    if (net.manual && performance.now() - net.manual < 9000) {
      net.prev = net.acts;
      net.ph = cyc - 0.01;
    } else {
      net.manual = 0;
      fwd(net);
    }
  }
}

export function layoutNet(sizes, x0, x1, top, bot) {
  const L = sizes.length;
  const maxN = Math.max(...sizes);
  const sp = Math.min(54, (bot - top) / Math.max(1, maxN - 1));
  const cy = (top + bot) / 2;
  return {
    sp,
    cy,
    maxN,
    pos: sizes.map((n, l) =>
      Array.from(
        {
          length: n,
        },
        (_, i) => [x0 + (l * (x1 - x0)) / (L - 1), cy + (i - (n - 1) / 2) * sp],
      ),
    ),
  };
}

/** Activations to show for layer l at the current phase. */
export function shownActs(net, l) {
  return net.ph >= l ? net.acts[l] : net.prev[l];
}
