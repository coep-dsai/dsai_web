import { gauss, rng } from '../../lib/math';

/** Least-squares polynomial fit via normal equations and Gaussian elimination. */
export function polyfit(pts: [number, number][], deg: number): number[] {
  const n = deg + 1;
  const A = Array.from({ length: n }, () => new Array<number>(n + 1).fill(0));
  for (const [x, y] of pts) {
    const pw = [1];
    for (let i = 1; i < 2 * n; i++) pw.push(pw[i - 1] * x);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) A[i][j] += pw[i + j];
      A[i][n] += pw[i] * y;
    }
  }
  for (let i = 0; i < n; i++) A[i][i] += 1e-9;
  for (let i = 0; i < n; i++) {
    let m = i;
    for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[m][i])) m = k;
    [A[i], A[m]] = [A[m], A[i]];
    for (let k = i + 1; k < n; k++) {
      const f = A[k][i] / A[i][i];
      for (let j = i; j <= n; j++) A[k][j] -= f * A[i][j];
    }
  }
  const c = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = A[i][n];
    for (let j = i + 1; j < n; j++) s -= A[i][j] * c[j];
    c[i] = s / A[i][i];
  }
  return c;
}

export const polyEval = (c: number[], x: number) => {
  let s = 0;
  let p = 1;
  for (const k of c) {
    s += k * p;
    p *= x;
  }
  return s;
};

export function createMlViz() {
  const r1 = rng(3);
  const pts: [number, number][] = [];
  for (let i = 0; i < 24; i++) {
    const x = -1 + (2 * i) / 23;
    pts.push([x, Math.sin(x * 2.6) * 0.55 + x * 0.2 + gauss(r1) * 0.12]);
  }
  const fits: number[][] = [];
  for (let d = 1; d <= 9; d++) fits.push(polyfit(pts, d));

  return (ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => {
    const deg = 1 + (Math.floor(t * 0.45) % 9);
    const c = fits[deg - 1];
    const X = (x: number) => 12 + ((x + 1) / 2) * (w - 24);
    const Y = (y: number) => h * 0.5 - y * h * 0.36;
    let mse = 0;
    for (const p of pts) mse += (p[1] - polyEval(c, p[0])) ** 2;
    mse /= pts.length;
    ctx.strokeStyle = '#0A0A0A';
    ctx.fillStyle = '#0A0A0A';
    ctx.globalAlpha = 0.3;
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    for (const p of pts) {
      ctx.moveTo(X(p[0]), Y(p[1]));
      ctx.lineTo(X(p[0]), Y(polyEval(c, p[0])));
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    for (const p of pts) {
      ctx.beginPath();
      ctx.arc(X(p[0]), Y(p[1]), 3.5, 0, 6.2832);
      ctx.fill();
    }
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let k = 0; k <= 120; k++) {
      const x = -1 + (2 * k) / 120;
      const y = Math.max(-1.3, Math.min(1.3, polyEval(c, x)));
      if (k) ctx.lineTo(X(x), Y(y));
      else ctx.moveTo(X(x), Y(y));
    }
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.font = '12px "IBM Plex Mono", monospace';
    ctx.fillText('degree ' + deg + '   error ' + mse.toFixed(4) + (deg >= 8 ? '   overfitting' : ''), 12, 16);
  };
}
