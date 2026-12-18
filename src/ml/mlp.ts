import { gauss, rng } from '../lib/math';

/** Fully connected net: tanh hidden layers, one sigmoid output. Trained with momentum SGD on cross-entropy. */
export interface Mlp {
  sizes: number[];
  W: number[][];
  B: number[][];
  vW: number[][];
  vB: number[][];
  epoch: number;
}

export function mlpInit(sizes: number[], seed: number): Mlp {
  const r = rng(seed);
  const W: number[][] = [];
  const B: number[][] = [];
  const vW: number[][] = [];
  const vB: number[][] = [];
  for (let l = 0; l < sizes.length - 1; l++) {
    const nin = sizes[l];
    const nout = sizes[l + 1];
    const sc = Math.sqrt(2 / (nin + nout));
    W.push(Array.from({ length: nin * nout }, () => gauss(r) * sc));
    B.push(new Array(nout).fill(0));
    vW.push(new Array(nin * nout).fill(0));
    vB.push(new Array(nout).fill(0));
  }
  return { sizes, W, B, vW, vB, epoch: 0 };
}

/** Returns every layer's activations; the last entry is [p]. */
export function mlpFwd(m: Mlp, x: number[]): number[][] {
  const acts = [x];
  let a = x;
  for (let l = 0; l < m.W.length; l++) {
    const nin = m.sizes[l];
    const nout = m.sizes[l + 1];
    const z: number[] = [];
    for (let j = 0; j < nout; j++) {
      let s = m.B[l][j];
      for (let i = 0; i < nin; i++) s += m.W[l][j * nin + i] * a[i];
      z.push(l === m.W.length - 1 ? 1 / (1 + Math.exp(-s)) : Math.tanh(s));
    }
    acts.push(z);
    a = z;
  }
  return acts;
}

export function mlpPredict(m: Mlp, x: number[]): number {
  const acts = mlpFwd(m, x);
  return acts[acts.length - 1][0];
}

/** One full-batch gradient step. Returns the mean cross-entropy loss before the step. */
export function mlpStep(m: Mlp, X: number[][], Y: number[], lr: number, mom: number): number {
  const L = m.W.length;
  const gW = m.W.map((w) => new Array(w.length).fill(0));
  const gB = m.B.map((b) => new Array(b.length).fill(0));
  let loss = 0;
  for (let n = 0; n < X.length; n++) {
    const acts = mlpFwd(m, X[n]);
    const out = acts[L][0];
    const y = Y[n];
    loss += -(y * Math.log(out + 1e-9) + (1 - y) * Math.log(1 - out + 1e-9));
    let delta = [out - y];
    for (let l = L - 1; l >= 0; l--) {
      const nin = m.sizes[l];
      const nout = m.sizes[l + 1];
      const a = acts[l];
      for (let j = 0; j < nout; j++) {
        gB[l][j] += delta[j];
        for (let i = 0; i < nin; i++) gW[l][j * nin + i] += delta[j] * a[i];
      }
      if (l > 0) {
        const nd: number[] = [];
        for (let i = 0; i < nin; i++) {
          let s = 0;
          for (let j = 0; j < nout; j++) s += m.W[l][j * nin + i] * delta[j];
          nd.push(s * (1 - a[i] * a[i]));
        }
        delta = nd;
      }
    }
  }
  const k = Math.max(1, X.length);
  for (let l = 0; l < L; l++) {
    for (let i = 0; i < m.W[l].length; i++) {
      m.vW[l][i] = mom * m.vW[l][i] - (lr * gW[l][i]) / k;
      m.W[l][i] += m.vW[l][i];
    }
    for (let j = 0; j < m.B[l].length; j++) {
      m.vB[l][j] = mom * m.vB[l][j] - (lr * gB[l][j]) / k;
      m.B[l][j] += m.vB[l][j];
    }
  }
  m.epoch++;
  return loss / k;
}
