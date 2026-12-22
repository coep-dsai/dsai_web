import { rng, TAU } from '../lib/math';
import { fwd, layoutNet, shownActs, tickNet } from '../ml/net';
import { drawNet } from './drawNet';

/**
 * The hero scene: 440 particles that drift as a plexus, condense into a live
 * [5, 8, 8, 6, 3] network, then re-form as the dotted DS·AI wordmark.
 * Ported from the reference's buildPoints / sampleLetters / heroLayout / drawHero.
 */

export const PARTICLES = 440;
export const HERO_SIZES = [5, 8, 8, 6, 3];
export const HERO_SEED = 21;
const LAYER_NAMES = ['Input', 'Hidden 1', 'Hidden 2', 'Hidden 3', 'Output'];
const OUT_NAMES = ['learn', 'build', 'compete'];

export function buildPoints() {
  const r = rng(7);
  const pts = [];
  for (let i = 0; i < PARTICLES; i++) {
    const a = r() * TAU;
    const d = Math.sqrt(r());
    pts.push({
      x: r(),
      y: r(),
      vx: (r() - 0.5) * 0.02,
      vy: (r() - 0.5) * 0.02,
      ox: Math.cos(a) * d,
      oy: Math.sin(a) * d,
      lx: null,
      ly: null,
    });
  }
  return pts;
}

/**
 * Render "DS·AI" in Chakra Petch on an offscreen canvas and assign one particle to
 * each sample point, at the finest grid step that needs no more than 440 points.
 * Returns the grid step as a fraction of the text width.
 */
export function sampleLetters(pts) {
  const W = 1000;
  const H = 360;
  const oc = document.createElement('canvas');
  oc.width = W;
  oc.height = H;
  const c = oc.getContext('2d', {
    willReadFrequently: true,
  });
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
  let cand = [];
  let st = 6;
  for (let step = 6; step <= 24; step++) {
    const cc = [];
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

export function heroLayout(net, w, h) {
  if (w <= 600) {
    // Stack the layers vertically. Each row uses the full width, including
    // the five touch targets and the three output labels.
    const width = Math.min(w - 24, 456);
    const top = Math.max(134, h * 0.205);
    const bottom = h - (h < 600 ? 146 : 164);
    const pos = net.sizes.map((count, layer) =>
      Array.from({ length: count }, (_, i) => [
        w / 2 + ((i + 0.5) / count - 0.5) * width,
        top + (layer * (bottom - top)) / (net.sizes.length - 1),
      ]),
    );
    return { pos, vertical: true, r: Math.min(12, width / 32) };
  }

  const narrow = w < 900;
  const nw = Math.min(820, w - 300);
  const x0 = narrow ? 62 : (w - nw) / 2;
  const x1 = narrow ? w - 128 : x0 + nw;
  const lay = layoutNet(net.sizes, x0, x1, h * 0.24, narrow ? h * 0.7 : h * 0.76);
  return {
    ...lay,
    r: Math.min(13, lay.sp * 0.3),
    narrow,
  };
}

/** Click on an input neuron: step its value through -1, -0.5, 0, 0.5, 1 and re-run the network. */
export function clickInput(net, x, y, w, h) {
  const lay = heroLayout(net, w, h);
  let hit = -1;
  // On phones the number and the input circle are one tap target.
  const radius = lay.vertical ? 24 : lay.r + 12;
  let bd = radius ** 2;
  lay.pos[0].forEach((q, i) => {
    const dy = lay.vertical ? Math.max(y - q[1], q[1] - 32 - y, 0) : q[1] - y;
    const d = (q[0] - x) ** 2 + dy ** 2;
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

// Allocate the remaining percentage points to the largest fractional parts.
export function outputPercentages(probabilities) {
  const exact = probabilities.map((p) => p * 100);
  const result = exact.map(Math.floor);
  const remainder = 100 - result.reduce((sum, n) => sum + n, 0);
  const order = exact.map((n, i) => i).sort((a, b) => (exact[b] - result[b]) - (exact[a] - result[a]));
  for (const index of order.slice(0, remainder)) result[index]++;
  return result;
}

function drawPhoneLabels(ctx, net, pos, w, h, alpha) {
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0A0A0A';
  ctx.globalAlpha = alpha;
  ctx.font = '500 13px "IBM Plex Mono", monospace';
  const inputs = shownActs(net, 0);
  pos[0].forEach(([x, y], i) => {
    const v = inputs[i];
    ctx.fillText((v >= 0 ? '+' : '−') + Math.abs(v).toFixed(2), x, y - 27);
  });

  const outputs = shownActs(net, 4);
  const best = outputs.indexOf(Math.max(...outputs));
  const percentages = outputPercentages(outputs);
  const bar = Math.min(92, pos[4][1][0] - pos[4][0][0] - 24);
  pos[4].forEach(([x, y], i) => {
    const name = OUT_NAMES[i];
    ctx.fillStyle = i === best ? '#0A0A0A' : '#4A4A4A';
    ctx.font = '500 14px "IBM Plex Sans", sans-serif';
    ctx.fillText(name[0].toUpperCase() + name.slice(1), x, y + 36);
    ctx.font = '700 23px "Chakra Petch", sans-serif';
    ctx.fillText(percentages[i] + '%', x, y + 62);
    ctx.fillStyle = '#E6E6E6';
    ctx.fillRect(x - bar / 2, y + 73, bar, 4);
    ctx.fillStyle = i === best ? '#0A0A0A' : '#777777';
    ctx.fillRect(x - bar / 2, y + 73, bar * outputs[i], 4);
  });

  ctx.fillStyle = '#4A4A4A';
  ctx.font = '13px "IBM Plex Sans", sans-serif';
  const captionY = pos[4][0][1] + (h < 600 ? 103 : 114);
  ctx.fillText('Three hidden layers (8 → 8 → 6) use tanh.', w / 2, captionY);
  ctx.fillText('Softmax converts scores to probabilities.', w / 2, captionY + 19);
}

function drawColumnLabels(ctx, net, lay, sw) {
  const nr = lay.r;
  const ly = lay.cy + ((lay.maxN - 1) / 2) * lay.sp + nr + 28;
  ctx.font = '12px "IBM Plex Sans", sans-serif';
  ctx.fillStyle = '#0A0A0A';
  ctx.textAlign = 'center';
  lay.pos.forEach((col, l) => {
    ctx.globalAlpha = sw * 0.9;
    ctx.fillText(LAYER_NAMES[l], col[0][0], ly);
    ctx.globalAlpha = sw * 0.55;
    ctx.fillText(
      l === 0 ? net.sizes[l] + ' values' : l === 4 ? 'softmax' : net.sizes[l] + ' tanh',
      col[0][0],
      ly + 16,
    );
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
}

// Sweep along the longer axis so distant pairs never need a distance check.
function drawConnections(ctx, points, radius, opacity, axis) {
  const sorted = points.slice().sort((a, b) => a[axis] - b[axis]);
  const limit = radius * radius;
  for (let i = 0; i < sorted.length; i++) {
    const p = sorted[i];
    for (let j = i + 1; j < sorted.length; j++) {
      const q = sorted[j];
      if (q[axis] - p[axis] >= radius) break;
      const dx = p[0] - q[0];
      const dy = p[1] - q[1];
      const squared = dx * dx + dy * dy;
      if (squared >= limit) continue;
      const alpha = (1 - Math.sqrt(squared) / radius) * opacity;
      if (alpha <= 0.01) continue;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.moveTo(p[0], p[1]);
      ctx.lineTo(q[0], q[1]);
      ctx.stroke();
    }
  }
}

export function drawHero(ctx, w, h, S, dt, a, b, still, covered = 0) {
  const { pts, net } = S;
  const lay = heroLayout(net, w, h);
  const nr = lay.r;
  const LW = Math.min(w * 0.86, 1240);
  const LH = LW * 0.36;
  const LX = (w - LW) / 2;
  const LY = h * 0.42 - LH / 2;
  const sw = a * (1 - b);
  const flat = [];
  const fli = [];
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
    return [x, y];
  });
  const noiseW = (1 - a) * (1 - b);
  // Shorter connections keep the same 440 particles legible on smaller screens.
  const R = w < 900 ? Math.min(110, Math.sqrt(w * h) / 11) : Math.max(110, Math.min(160, w / 9));
  const R3 = (S.lstep || 0.014) * LW * 1.5;
  ctx.strokeStyle = '#0A0A0A';
  ctx.lineWidth = 0.8;
  if (noiseW > 0.01 || b > 0.01) {
    const radius = noiseW > 0.01 ? R : R3;
    // Include a margin for lines crossing the edge of the intro.
    const visible = covered ? P.filter((q) => q[1] >= covered - radius) : P;
    drawConnections(ctx, visible, radius, noiseW > 0.01 ? 0.4 * noiseW : 0.7 * b, w > h ? 0 : 1);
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
  let hv = null;
  if (sw > 0.6 && mx > -999) {
    let bd = (nr + 10) ** 2;
    flat.forEach((q, k) => {
      const d = (q[0] - mx) ** 2 + (q[1] - my) ** 2;
      if (d < bd) {
        bd = d;
        hv = {
          l: fli[k][0],
          i: fli[k][1],
        };
      }
    });
  }
  if (sw > 0.04) {
    drawNet(
      ctx,
      net,
      lay.pos,
      net.sizes.map((_, l) => (lay.vertical && (l === 0 || l === 4) ? 15 : nr)),
      {
        ink: '#0A0A0A',
        paper: '#FFFFFF',
        grey: '#9A9A9A',
        alpha: sw,
        hover: hv,
        still,
      },
    );
    if (lay.vertical) drawPhoneLabels(ctx, net, lay.pos, w, h, sw);
    else drawColumnLabels(ctx, net, lay, sw);
    if (hv && !lay.vertical) {
      const H = hv;
      const v = shownActs(net, H.l)[H.i];
      const q = lay.pos[H.l][H.i];
      const tip =
        H.l === 0
          ? 'click to change: ' + v.toFixed(2)
          : LAYER_NAMES[H.l] + ', neuron ' + (H.i + 1) + ': ' + v.toFixed(3);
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
    if (q[1] + 3 < covered) return;
    let al = 0.85 * (1 - sw);
    if (pts[i].lx == null) al *= 1 - b;
    if (al < 0.02) return;
    ctx.globalAlpha = al;
    ctx.beginPath();
    ctx.arc(q[0], q[1], 2.2 + b * 0.6, 0, TAU);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  const hvv = hv;
  return {
    hoverInput: !!hvv && hvv.l === 0,
  };
}
