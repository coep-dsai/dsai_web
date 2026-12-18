import { gauss, rng } from '../lib/math';
import { mlpInit, mlpPredict, mlpStep, type Mlp } from './mlp';

/** A dot on the board, in [-1, 1]². c = 0 black, 1 white. */
export interface Dot {
  x: number;
  y: number;
  c: 0 | 1;
}

export const SPLIT_PATTERNS = ['Two groups', 'Ring', 'Corners'] as const;

export function splitPattern(k: number, salt = Math.floor(Math.random() * 1000)): Dot[] {
  const r = rng(40 + k + salt);
  const g = () => gauss(r);
  const P: Dot[] = [];
  if (k === 0)
    for (let i = 0; i < 24; i++) {
      const c = (i % 2) as 0 | 1;
      P.push({ x: (c ? 0.4 : -0.4) + g() * 0.2, y: (c ? -0.25 : 0.25) + g() * 0.2, c });
    }
  if (k === 1)
    for (let i = 0; i < 36; i++) {
      const c = i % 3 === 0 ? 0 : 1;
      const a = r() * 6.2832;
      const d = c ? 0.6 + r() * 0.25 : r() * 0.28;
      P.push({ x: Math.cos(a) * d * 0.8, y: Math.sin(a) * d, c });
    }
  if (k === 2)
    for (let i = 0; i < 32; i++) {
      const x = (r() * 2 - 1) * 0.85;
      const y = (r() * 2 - 1) * 0.85;
      if (Math.abs(x) < 0.1 || Math.abs(y) < 0.1) {
        i--;
        continue;
      }
      P.push({ x, y, c: x * y > 0 ? 1 : 0 });
    }
  return P.map((q) => ({ x: Math.max(-0.95, Math.min(0.95, q.x)), y: Math.max(-0.95, Math.min(0.95, q.y)), c: q.c }));
}

export function newSplitModel(seed = 5 + Math.floor(Math.random() * 99)): Mlp {
  return mlpInit([2, 10, 10, 1], seed);
}

export function hasBothColours(pts: Dot[]): boolean {
  return pts.some((q) => q.c === 0) && pts.some((q) => q.c === 1);
}

/** `steps` full-batch steps with the page's settings (lr 0.12, momentum 0.9). */
export function trainSplit(m: Mlp, pts: Dot[], steps: number): void {
  if (!hasBothColours(pts)) return;
  const X = pts.map((q) => [q.x, q.y]);
  const Y = pts.map((q) => q.c);
  for (let k = 0; k < steps; k++) mlpStep(m, X, Y, 0.12, 0.9);
}

/** Fraction of dots on the correct side of the 0.5 boundary. */
export function splitAccuracy(m: Mlp, pts: Dot[]): number {
  if (!pts.length) return 0;
  let right = 0;
  for (const q of pts) if ((mlpPredict(m, [q.x, q.y]) > 0.5 ? 1 : 0) === q.c) right++;
  return right / pts.length;
}
