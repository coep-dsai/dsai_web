import { TAU } from '../lib/math';
import { shownActs, type DisplayNet } from '../ml/net';

export interface DrawNetOpts {
  ink: string;
  paper: string;
  grey: string;
  alpha: number;
  hover?: { l: number; i: number } | null;
  noRings?: boolean;
  still: boolean;
}

/**
 * Draw a DisplayNet: solid positive / dashed negative weights, pulses travelling
 * along the active layer, neurons filled by activation magnitude.
 */
export function drawNet(ctx: CanvasRenderingContext2D, net: DisplayNet, pos: [number, number][][], rad: number[], o: DrawNetOpts) {
  const L = net.sizes.length;
  const ph = net.ph;
  const al = o.alpha;
  const hv = o.hover;
  ctx.strokeStyle = o.ink;
  for (let pass = 0; pass < 2; pass++) {
    ctx.setLineDash(pass ? [3, 3] : []);
    for (let l = 0; l < L - 1; l++) {
      const nin = net.sizes[l];
      const nout = net.sizes[l + 1];
      const a = shownActs(net, l);
      const Wl = net.W[l];
      for (let j = 0; j < nout; j++)
        for (let i = 0; i < nin; i++) {
          const wv = Wl[j * nin + i];
          if (wv < 0 !== (pass === 1)) continue;
          const m = Math.min(1, (Math.abs(wv) / net.wmax) * (0.35 + 0.65 * Math.abs(a[i])));
          let k = 0.05 + 0.42 * m;
          if (hv) k = (hv.l === l && hv.i === i) || (hv.l === l + 1 && hv.i === j) ? 0.3 + 0.7 * m : k * 0.25;
          const A = pos[l][i];
          const B = pos[l + 1][j];
          ctx.globalAlpha = al * k;
          ctx.lineWidth = 0.5 + (1.6 * Math.abs(wv)) / net.wmax;
          ctx.beginPath();
          ctx.moveTo(A[0], A[1]);
          ctx.lineTo(B[0], B[1]);
          ctx.stroke();
        }
    }
  }
  ctx.setLineDash([]);
  const lw = Math.floor(ph);
  const s = ph - lw;
  if (!o.still && lw < L - 1) {
    const nin = net.sizes[lw];
    const nout = net.sizes[lw + 1];
    const a = net.acts[lw];
    const Wl = net.W[lw];
    ctx.fillStyle = o.ink;
    for (let j = 0; j < nout; j++)
      for (let i = 0; i < nin; i++) {
        const m = Math.abs(Wl[j * nin + i] * a[i]) / net.wmax;
        if (m < 0.18) continue;
        const A = pos[lw][i];
        const B = pos[lw + 1][j];
        ctx.globalAlpha = al * Math.min(1, m * 1.8) * Math.sin(Math.PI * s);
        ctx.beginPath();
        ctx.arc(A[0] + (B[0] - A[0]) * s, A[1] + (B[1] - A[1]) * s, 1.5 + 2 * Math.min(1, m), 0, TAU);
        ctx.fill();
      }
  }
  for (let l = 0; l < L; l++) {
    const a = shownActs(net, l);
    const d = ph - l;
    const r = rad[l];
    pos[l].forEach((p, i) => {
      if (!o.still && !o.noRings && d >= 0 && d < 0.6) {
        ctx.strokeStyle = o.ink;
        ctx.globalAlpha = al * (1 - d / 0.6) * 0.5;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(p[0], p[1], r + 3 + d * 14, 0, TAU);
        ctx.stroke();
      }
      const on = hv && hv.l === l && hv.i === i;
      ctx.globalAlpha = al;
      ctx.fillStyle = o.paper;
      ctx.strokeStyle = o.ink;
      ctx.lineWidth = on ? 2.6 : 1.4;
      ctx.beginPath();
      ctx.arc(p[0], p[1], r, 0, TAU);
      ctx.fill();
      ctx.stroke();
      const v = a[i];
      ctx.fillStyle = v >= 0 ? o.ink : o.grey;
      ctx.beginPath();
      ctx.arc(p[0], p[1], Math.max(0.8, r * 0.72 * Math.min(1, Math.sqrt(Math.abs(v)))), 0, TAU);
      ctx.fill();
    });
  }
  ctx.globalAlpha = 1;
  ctx.lineWidth = 1;
}
