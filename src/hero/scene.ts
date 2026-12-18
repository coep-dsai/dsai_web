import { rng, TAU } from '../lib/math';
import { fwd, layoutNet, shownActs, tickNet, type DisplayNet, type NetLayout } from '../ml/net';
import { drawNet } from './drawNet';

/**
 * The hero scene: 440 particles that drift as a plexus, condense into a live
 * [5, 8, 8, 6, 3] network, then re-form as the dotted DS·AI wordmark.
 * Ported from the reference's buildPoints / sampleLetters / heroLayout / drawHero.
 */
export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ox: number;
  oy: number;
  lx: number | null;
  ly: number | null;
}

export interface HeroLayout extends NetLayout {
  r: number;
  narrow: boolean;
}

export const PARTICLES = 440;
export const HERO_SIZES = [5, 8, 8, 6, 3];
export const HERO_SEED = 21;
const LAYER_NAMES = ['Input', 'Hidden 1', 'Hidden 2', 'Hidden 3', 'Output'];
const OUT_NAMES = ['learn', 'build', 'compete'];

export function buildPoints(): Particle[] {
  const r = rng(7);
  const pts: Particle[] = [];
  for (let i = 0; i < PARTICLES; i++) {
    const a = r() * TAU;
    const d = Math.sqrt(r());
    pts.push({ x: r(), y: r(), vx: (r() - 0.5) * 0.02, vy: (r() - 0.5) * 0.02, ox: Math.cos(a) * d, oy: Math.sin(a) * d, lx: null, ly: null });
  }
  return pts;
}

/**
 * Render "DS·AI" in Chakra Petch on an offscreen canvas and assign one particle to
 * each sample point, at the finest grid step that needs no more than 440 points.
 * Returns the grid step as a fraction of the text width.
 */
export function sampleLetters(pts: Particle[]): number | null {
  const W = 1000;
  const H = 360;
  const oc = document.createElement('canvas');
  oc.width = W;
  oc.height = H;
  const c = oc.getContext('2d', { willReadFrequently: true });
  if (!c) return null;
  let fs = 330;
  c.font = '700 ' + fs + 'px "Chakra Petch", "Arial Black", sans-serif';
  const tw = c.measureText('DS·AI').width;
  if (tw > 960) {
    fs *= 960 / tw;
    c.font = '700 ' + fs + 'px "Chakra Petch", "Arial Black", sans-serif';
  }
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('DS·AI', W / 2, H / 2 + 8);
  const d = c.getImageData(0, 0, W, H).data;
  let cand: [number, number][] = [];
  let st = 6;
  for (let step = 6; step <= 24; step++) {
    const cc: [number, number][] = [];
    for (let y = step >> 1; y < H; y += step)
      for (let x = step >> 1; x < W; x += step) if (d[(y * W + x) * 4 + 3] > 128) cc.push([x / W, y / H]);
    if (cc.length <= pts.length) {
      cand = cc;
      st = step;
      break;
    }
  }
  if (!cand.length) return null;
  const r = rng(99);
  const order = pts.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const k = Math.floor(r() * (i + 1));
    [order[i], order[k]] = [order[k], order[i]];
  }
  pts.forEach((p) => {
    p.lx = null;
    p.ly = null;
  });
  cand.forEach((q, i) => {
    const p = pts[order[i]];
    p.lx = q[0];
    p.ly = q[1];
  });
  return st / W;
}

export function heroLayout(net: DisplayNet, w: number, h: number): HeroLayout {
  const narrow = w < 900;
  const nw = Math.min(820, w - 300);
  const x0 = narrow ? 62 : (w - nw) / 2;
  const x1 = narrow ? w - 128 : x0 + nw;
  const lay = layoutNet(net.sizes, x0, x1, h * 0.24, narrow ? h * 0.7 : h * 0.76);
  return { ...lay, r: Math.min(13, lay.sp * 0.3), narrow };
}

/** Click on an input neuron: step its value through -1, -0.5, 0, 0.5, 1 and re-run the network. */
export function clickInput(net: DisplayNet, x: number, y: number, w: number, h: number): boolean {
  const lay = heroLayout(net, w, h);
  let hit = -1;
  let bd = (lay.r + 12) ** 2;
  lay.pos[0].forEach((q, i) => {
    const d = (q[0] - x) ** 2 + (q[1] - y) ** 2;
    if (d < bd) {
      bd = d;
      hit = i;
    }
  });
  if (hit < 0) return false;
  const x0 = net.acts[0].slice();
  const steps = [-1, -0.5, 0, 0.5, 1];
  const k = steps.findIndex((v) => Math.abs(v - x0[hit]) < 0.13);
  // Values not on the 0.5 grid (e.g. 0.25) jump to -1, as in the reference.
  x0[hit] = k < 0 ? -1 : steps[(k + 1) % steps.length];
  fwd(net, x0);
  net.ph = 0;
  net.manual = performance.now();
  return true;
}

export interface HeroState {
  pts: Particle[];
  net: DisplayNet;
  lstep: number;
  mx: number;
  my: number;
}

export function drawHero(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  S: HeroState,
  dt: number,
  a: number,
  b: number,
  still: boolean,
): { hoverInput: boolean } {
  const { pts, net } = S;
  const lay = heroLayout(net, w, h);
  const nr = lay.r;
  const LW = Math.min(w * 0.86, 1240);
  const LH = LW * 0.36;
  const LX = (w - LW) / 2;
  const LY = h * 0.42 - LH / 2;
  const sw = a * (1 - b);
  const flat: [number, number][] = [];
  const fli: [number, number][] = [];
  lay.pos.forEach((col, l) =>
    col.forEach((q, i) => {
      flat.push(q);
      fli.push([l, i]);
    }),
  );
  if (sw > 0.05) tickNet(net, dt, still);
  const mx = S.mx;
  const my = S.my;
  const P = pts.map((p, i) => {
    if (!still) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.x < 0 || p.x > 1) p.vx *= -1;
      if (p.y < 0 || p.y > 1) p.vy *= -1;
    }
    let x = p.x * w;
    let y = p.y * h;
    if (a > 0) {
      const q = flat[i % flat.length];
      x += (q[0] + p.ox * nr * 0.6 - x) * a;
      y += (q[1] + p.oy * nr * 0.6 - y) * a;
    }
    if (p.lx != null && p.ly != null && b > 0) {
      x += (LX + p.lx * LW - x) * b;
      y += (LY + p.ly * LH - y) * b;
    }
    if (b > 0.5 && mx > -999) {
      const dx = x - mx;
      const dy = y - my;
      const d = Math.hypot(dx, dy);
      if (d < 110 && d > 0.1) {
        const f = (1 - d / 110) * 46 * b;
        x += (dx / d) * f;
        y += (dy / d) * f;
      }
    }
    return [x, y] as [number, number];
  });

  const noiseW = (1 - a) * (1 - b);
  // Phones: a shorter link radius, or the plexus turns solid black behind the heading.
  const R = w < 600 ? 72 : Math.max(110, Math.min(160, w / 9));
  const R3 = (S.lstep || 0.014) * LW * 1.5;
  ctx.strokeStyle = '#0A0A0A';
  ctx.lineWidth = 0.8;
  if (noiseW > 0.01 || b > 0.01) {
    for (let i = 0; i < P.length; i++)
      for (let k = i + 1; k < P.length; k++) {
        const dx = P[i][0] - P[k][0];
        const dy = P[i][1] - P[k][1];
        if (Math.abs(dx) > R || Math.abs(dy) > R) continue;
        const d = Math.sqrt(dx * dx + dy * dy);
        let al = 0;
        if (d < R && noiseW > 0.01) al = (1 - d / R) * 0.4 * noiseW;
        // Wordmark links only between particles that belong to the letters (the others fade out).
        if (d < R3 && b > 0.01 && pts[i].lx != null && pts[k].lx != null) al = Math.max(al, (1 - d / R3) * 0.7 * b);
        if (al > 0.01) {
          ctx.globalAlpha = al;
          ctx.beginPath();
          ctx.moveTo(P[i][0], P[i][1]);
          ctx.lineTo(P[k][0], P[k][1]);
          ctx.stroke();
        }
      }
  }
  if (mx > -999 && noiseW + b > 0.05) {
    const cw = noiseW + b * 0.5;
    for (const q of P) {
      const d = Math.hypot(q[0] - mx, q[1] - my);
      if (d < 190) {
        ctx.globalAlpha = (1 - d / 190) * 0.6 * cw;
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(q[0], q[1]);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = Math.max(0.2, cw);
    ctx.fillStyle = '#0A0A0A';
    ctx.beginPath();
    ctx.arc(mx, my, 4, 0, TAU);
    ctx.fill();
  }

  let hv: { l: number; i: number } | null = null;
  if (sw > 0.6 && mx > -999) {
    let bd = (nr + 10) ** 2;
    flat.forEach((q, k) => {
      const d = (q[0] - mx) ** 2 + (q[1] - my) ** 2;
      if (d < bd) {
        bd = d;
        hv = { l: fli[k][0], i: fli[k][1] };
      }
    });
  }

  if (sw > 0.04) {
    drawNet(ctx, net, lay.pos, net.sizes.map(() => nr), { ink: '#0A0A0A', paper: '#FFFFFF', grey: '#9A9A9A', alpha: sw, hover: hv, still });
    const ly = lay.cy + ((lay.maxN - 1) / 2) * lay.sp + nr + 28;
    ctx.font = '12px "IBM Plex Sans", sans-serif';
    ctx.fillStyle = '#0A0A0A';
    ctx.textAlign = 'center';
    // Short names when columns are too close for "Hidden 1" (phones).
    const short = lay.pos[1][0][0] - lay.pos[0][0][0] < 64;
    lay.pos.forEach((col, l) => {
      ctx.globalAlpha = sw * 0.9;
      ctx.fillText(short && l > 0 && l < 4 ? 'H' + l : LAYER_NAMES[l], col[0][0], ly);
      ctx.globalAlpha = sw * 0.55;
      ctx.fillText(l === 0 ? net.sizes[l] + ' values' : l === 4 ? 'softmax' : net.sizes[l] + ' tanh', col[0][0], ly + 16);
    });
    ctx.font = '12px "IBM Plex Mono", monospace';
    ctx.globalAlpha = sw * 0.9;
    ctx.textAlign = 'right';
    lay.pos[0].forEach((q, i) => {
      const v = shownActs(net, 0)[i];
      ctx.fillText((v >= 0 ? '+' : '−') + Math.abs(v).toFixed(2), q[0] - nr - 8, q[1] + 4);
    });
    ctx.textAlign = 'left';
    const o = shownActs(net, 4);
    const best = o.indexOf(Math.max(...o));
    lay.pos[4].forEach((q, i) => {
      ctx.font = (i === best ? '600 ' : '') + (lay.narrow ? '11px' : '13px') + ' "IBM Plex Mono", monospace';
      ctx.fillText(OUT_NAMES[i] + ' ' + o[i].toFixed(2), q[0] + nr + 10, q[1] + 4);
    });
    if (hv) {
      const H = hv as { l: number; i: number };
      const v = shownActs(net, H.l)[H.i];
      const q = lay.pos[H.l][H.i];
      const tip = H.l === 0 ? 'click to change: ' + v.toFixed(2) : LAYER_NAMES[H.l] + ', neuron ' + (H.i + 1) + ': ' + v.toFixed(3);
      ctx.font = '12px "IBM Plex Sans", sans-serif';
      ctx.globalAlpha = 1;
      const tw = ctx.measureText(tip).width;
      const tx = Math.max(4, Math.min(w - tw - 20, q[0] - tw / 2 - 8));
      ctx.fillStyle = '#0A0A0A';
      ctx.fillRect(tx, q[1] - nr - 32, tw + 16, 22);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(tip, tx + 8, q[1] - nr - 17);
    }
    ctx.textAlign = 'left';
    ctx.globalAlpha = 1;
  }

  ctx.fillStyle = '#0A0A0A';
  P.forEach((q, i) => {
    let al = 0.85 * (1 - sw);
    if (pts[i].lx == null) al *= 1 - b;
    if (al < 0.02) return;
    ctx.globalAlpha = al;
    ctx.beginPath();
    ctx.arc(q[0], q[1], 2.2 + b * 0.6, 0, TAU);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  const hvv = hv as { l: number; i: number } | null;
  return { hoverInput: !!hvv && hvv.l === 0 };
}
