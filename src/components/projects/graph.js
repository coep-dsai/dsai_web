import { DOMAIN_EDGES, DOMAINS, PROJECTS } from '../../config/projects';
import { clamp, rng, TAU } from '../../lib/math';

// This seed keeps circles, squares and names apart with the current projects.
// If a new project crowds the graph, try another number.
const SEED = 91;

/** Fields and projects laid out once by a small force simulation (repulsion + springs). */
export function buildGraph(seed = SEED) {
  const nodes = [];
  const edges = [];
  const index = {};
  DOMAINS.forEach(([id, label]) => {
    index[id] = nodes.length;
    const count = PROJECTS.filter((p) => p.fields.includes(id)).length;
    nodes.push({ label, project: -1, count });
  });
  DOMAIN_EDGES.forEach(([a, b]) => edges.push([index[a], index[b]]));
  PROJECTS.forEach((p, i) => {
    p.fields.forEach((field) => edges.push([nodes.length, index[field]]));
    nodes.push({ label: p.title, project: i, count: 0 });
  });

  const r = rng(seed);
  for (const n of nodes) {
    n.x = (r() - 0.5) * 0.8;
    n.y = (r() - 0.5) * 0.8;
    n.vx = 0;
    n.vy = 0;
    n.phase = r() * TAU;
  }
  for (let step = 0; step < 700; step++) {
    for (let i = 0; i < nodes.length; i++)
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const f = 0.006 / (dx * dx + dy * dy + 1e-4);
        a.vx += dx * f;
        a.vy += dy * f;
        b.vx -= dx * f;
        b.vy -= dy * f;
      }
    for (const [i, j] of edges) {
      const a = nodes[i];
      const b = nodes[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy) + 1e-6;
      const f = (d - 0.26) * 0.02;
      a.vx += (dx / d) * f;
      a.vy += (dy / d) * f;
      b.vx -= (dx / d) * f;
      b.vy -= (dy / d) * f;
    }
    for (const n of nodes) {
      n.vx -= n.x * 0.006;
      n.vy -= n.y * 0.006;
      n.x += n.vx;
      n.y += n.vy;
      n.vx *= 0.8;
      n.vy *= 0.8;
    }
  }

  // Scale to 0–1 so the graph fills any canvas.
  for (const axis of ['x', 'y']) {
    const values = nodes.map((n) => n[axis]);
    const min = Math.min(...values);
    const range = Math.max(...values) - min || 1;
    for (const n of nodes) n[axis] = (n[axis] - min) / range;
  }
  return { nodes, edges, flow: edges.map(() => Math.random()) };
}

export const isNarrow = (w) => w < 560;

/** Resting position of every node on a canvas of this size. */
export function restingPositions(nodes, w, h) {
  const narrow = isNarrow(w);
  return nodes.map((n) => [(narrow ? 26 : 64) + n.x * (w - (narrow ? 52 : 190)), 46 + n.y * (h - 92)]);
}

const radius = (n, narrow) => (narrow ? 5 + n.count * 0.9 : 6 + n.count * 1.3);

/**
 * Pick the side of a node where its name covers the fewest nodes and names.
 * `placed` holds [left, right, y] for names already drawn; the choice is added to it.
 */
export function placeLabel({ nodes, home, i, textWidth, active, w, placed }) {
  const narrow = isNarrow(w);
  const [x, y] = home[i];
  const gap = active ? 20 : radius(nodes[i], narrow) + 7;
  const fit = (left) => clamp(left, 6, w - 6 - textWidth);
  const cost = ([rawLeft, ly]) => {
    const left = fit(rawLeft);
    const right = left + textWidth;
    let total = 0;
    home.forEach(([nx, ny], j) => {
      const r = nodes[j].project < 0 ? radius(nodes[j], narrow) : 9;
      if (j !== i && nx > left - r - 3 && nx < right + r + 3 && Math.abs(ny - ly) < r + 10) total += 2;
    });
    for (const [l, r, py] of placed) if (l < right + 4 && r > left - 4 && Math.abs(py - ly) < 21) total += 3;
    return total;
  };
  const under = [x - textWidth / 2, y + gap + 9];
  const over = [x - textWidth / 2, y - gap - 7];
  const sides = [[x + gap, y], [x - gap - textWidth, y]].filter(([l]) => l > 6 && l + textWidth < w - 6);
  let spots = [...sides, under, over];
  if (active) spots = [over, under, ...sides];
  else if (narrow) spots = [under, over, ...sides];
  // Small screens name the highlighted project in the corner instead.
  if (active && narrow) spots = [[14, 20]];
  const costs = spots.map(cost);
  const best = costs.indexOf(Math.min(...costs));
  const left = fit(spots[best][0]);
  placed.push([left, left + textWidth, spots[best][1]]);
  return { left, y: spots[best][1], cost: costs[best] };
}

const INK = '#0A0A0A';

/** Draw one frame. Returns the current node positions for hit-testing. */
export function drawGraph({ ctx, w, h }, graph, active, clock, dt) {
  const { nodes, edges, flow } = graph;
  const narrow = isNarrow(w);
  const home = restingPositions(nodes, w, h);
  const pos = home.map(([x, y], i) => [
    x + Math.sin(clock * 0.5 + nodes[i].phase) * 4,
    y + Math.cos(clock * 0.4 + nodes[i].phase) * 4,
  ]);
  const act = nodes.findIndex((n) => n.project === active);
  const lit = new Set([act]);
  edges.forEach(([a, b]) => {
    if (a === act) lit.add(b);
    if (b === act) lit.add(a);
  });

  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;
  edges.forEach(([i, j], e) => {
    const on = i === act || j === act;
    const [ax, ay] = pos[i];
    const [bx, by] = pos[j];
    ctx.globalAlpha = on ? 1 : 0.15;
    ctx.lineWidth = on ? 2 : 1;
    ctx.setLineDash(on ? [6, 5] : []);
    ctx.lineDashOffset = -clock * 30;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.stroke();
    flow[e] = (flow[e] + dt * (on ? 0.6 : 0.15)) % 1;
    ctx.globalAlpha = on ? 1 : 0.3;
    ctx.fillRect(ax + (bx - ax) * flow[e] - 2, ay + (by - ay) * flow[e] - 2, 4, 4);
  });
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;

  nodes.forEach((n, i) => {
    const [x, y] = pos[i];
    const color = lit.has(i) ? INK : '#8C8C8C';
    ctx.strokeStyle = color;
    ctx.lineWidth = i === act ? 2.6 : 1.6;
    if (n.project < 0) {
      ctx.fillStyle = lit.has(i) ? INK : '#FFFFFF';
      ctx.beginPath();
      ctx.arc(x, y, radius(n, narrow), 0, TAU);
      ctx.fill();
      ctx.stroke();
    } else {
      const s = i === act ? 20 : 13;
      ctx.fillStyle = color;
      ctx.fillRect(x - s / 2, y - s / 2, s, s);
    }
  });

  const placed = [];
  ctx.textBaseline = 'middle';
  function label(i) {
    const on = i === act;
    ctx.font = on
      ? `700 ${narrow ? 14 : 17}px "Chakra Petch", sans-serif`
      : `${lit.has(i) ? 600 : 400} ${narrow ? 12 : 14}px "IBM Plex Sans", sans-serif`;
    const textWidth = ctx.measureText(nodes[i].label).width;
    const spot = placeLabel({ nodes, home, i, textWidth, active: on, w, placed });
    // Move with the node, except for the corner name on small screens.
    const drift = on && narrow ? [0, 0] : [pos[i][0] - home[i][0], pos[i][1] - home[i][1]];
    const x = clamp(spot.left + drift[0], 6, w - 6 - textWidth);
    const y = spot.y + drift[1];
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.fillRect(x - 3, y - 10, textWidth + 6, 20);
    ctx.fillStyle = lit.has(i) ? INK : '#5A5A5A';
    ctx.fillText(nodes[i].label, x, y);
  }
  nodes.forEach((n, i) => {
    if (n.project < 0 && (!narrow || lit.has(i))) label(i);
  });
  label(act);
  ctx.textBaseline = 'alphabetic';
  return pos;
}

/** Project under the pointer, or -1. */
export function projectAt(nodes, positions, x, y) {
  let nearest = 32;
  let hit = -1;
  positions.forEach(([nx, ny], i) => {
    const distance = Math.hypot(nx - x, ny - y);
    if (nodes[i].project >= 0 && distance < nearest) {
      nearest = distance;
      hit = nodes[i].project;
    }
  });
  return hit;
}
