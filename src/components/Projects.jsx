import { useRef, useState } from 'react';
import { DOMAIN_EDGES, DOMAINS, PROJECTS } from '../config/content';
import { useFrame } from '../hooks/useFrame';
import { sizeCanvas } from '../lib/canvas';
import { rng } from '../lib/math';

/** Fields and projects laid out once by a small force simulation (repulsion + springs). */
function buildGraph() {
  const nodes = [];
  const edges = [];
  const idx = {};
  const node = (label, kind, p) => ({
    label,
    kind,
    p,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    ph: 0,
    nx: 0,
    ny: 0,
  });
  DOMAINS.forEach(([id, name]) => {
    idx[id] = nodes.length;
    nodes.push(node(name, 0, -1));
  });
  DOMAIN_EDGES.forEach(([a, b]) => edges.push([idx[a], idx[b]]));
  PROJECTS.forEach((p, k) => {
    const n = nodes.length;
    nodes.push(node(p.t, 1, k));
    p.l.forEach((l) => edges.push([n, idx[l]]));
  });
  const r = rng(9);
  nodes.forEach((n) => {
    n.x = (r() - 0.5) * 0.8;
    n.y = (r() - 0.5) * 0.8;
    n.ph = r() * 6.28;
  });
  for (let it = 0; it < 600; it++) {
    for (let i = 0; i < nodes.length; i++)
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const f = 0.0016 / (dx * dx + dy * dy + 1e-4);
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
      const d = Math.sqrt(dx * dx + dy * dy) + 1e-6;
      const f = (d - 0.32) * 0.02;
      a.vx += (dx / d) * f;
      a.vy += (dy / d) * f;
      b.vx -= (dx / d) * f;
      b.vy -= (dy / d) * f;
    }
    for (const n of nodes) {
      n.vx -= n.x * 0.004;
      n.vy -= n.y * 0.004;
      n.x += n.vx;
      n.y += n.vy;
      n.vx *= 0.8;
      n.vy *= 0.8;
    }
  }
  const xs = nodes.map((n) => n.x);
  const ys = nodes.map((n) => n.y);
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  const y0 = Math.min(...ys);
  const y1 = Math.max(...ys);
  nodes.forEach((n) => {
    n.nx = (n.x - x0) / (x1 - x0 || 1);
    n.ny = (n.y - y0) / (y1 - y0 || 1);
  });
  return {
    nodes,
    edges,
    flow: edges.map(() => Math.random()),
  };
}

const DOMAIN_NAME = Object.fromEntries(DOMAINS);

export function Projects() {
  const cvRef = useRef(null);
  const G = useRef(null);
  if (!G.current) G.current = buildGraph();
  const positions = useRef([]);
  const [selected, setSelected] = useState(0);
  const [hovered, setHovered] = useState(-1);
  const [focused, setFocused] = useState(-1);
  // Preview one project across the list, graph and details. Clicking pins it.
  const active = hovered >= 0 ? hovered : focused >= 0 ? focused : selected;

  function selectProject(index) {
    setSelected(index);
    setHovered(-1);
    setFocused(-1);
  }

  // Hit-test taps directly too. Touch screens have no preceding hover.
  function projectAt(event) {
    const { offsetX, offsetY } = event.nativeEvent;
    let nearest = 32;
    let hit = -1;
    positions.current.forEach(([x, y], i) => {
      const node = G.current.nodes[i];
      const distance = Math.hypot(x - offsetX, y - offsetY);
      if (node.kind && distance < nearest) {
        nearest = distance;
        hit = node.p;
      }
    });
    return hit;
  }

  function onMove(event) {
    if (event.pointerType !== 'mouse') return;
    const hit = projectAt(event);
    setHovered(hit);
    event.currentTarget.style.cursor = hit === -1 ? 'default' : 'pointer';
  }

  useFrame(cvRef, ({ dt, clock }) => {
    const S = sizeCanvas(cvRef.current);
    if (!S) return;
    const { ctx, w, h } = S;
    const g = G.current;
    const t = clock;
    const nar = w < 560;
    const pos = g.nodes.map((n) => [
      (nar ? 24 : 80) + n.nx * (w - (nar ? 48 : 220)) + Math.sin(t * 0.5 + n.ph) * 4,
      50 + n.ny * (h - 100) + Math.cos(t * 0.4 + n.ph) * 4,
    ]);
    positions.current = pos;
    const act = g.nodes.findIndex((n) => n.kind && n.p === active);
    const nb = new Set([act]);
    g.edges.forEach(([a, b]) => {
      if (a === act) nb.add(b);
      if (b === act) nb.add(a);
    });
    g.edges.forEach(([i, j], e) => {
      const on = i === act || j === act;
      ctx.strokeStyle = '#0A0A0A';
      ctx.globalAlpha = on ? 0.9 : 0.16;
      ctx.lineWidth = on ? 1.8 : 1;
      if (on) {
        ctx.setLineDash([6, 5]);
        ctx.lineDashOffset = -t * 30;
      }
      ctx.beginPath();
      ctx.moveTo(pos[i][0], pos[i][1]);
      ctx.lineTo(pos[j][0], pos[j][1]);
      ctx.stroke();
      ctx.setLineDash([]);
      g.flow[e] = (g.flow[e] + dt * (on ? 0.6 : 0.15)) % 1;
      const s = g.flow[e];
      ctx.globalAlpha = on ? 1 : 0.3;
      ctx.fillStyle = '#0A0A0A';
      ctx.fillRect(pos[i][0] + (pos[j][0] - pos[i][0]) * s - 2, pos[i][1] + (pos[j][1] - pos[i][1]) * s - 2, 4, 4);
    });
    g.nodes.forEach((n, k) => {
      const [x, y] = pos[k];
      const on = k === act;
      const lit = nb.has(k);
      ctx.globalAlpha = lit ? 1 : 0.35;
      if (n.kind) {
        const s = on ? 18 : 12;
        ctx.fillStyle = '#0A0A0A';
        ctx.fillRect(x - s / 2, y - s / 2, s, s);
        ctx.font = (on ? '700 16px ' : '600 13px ') + '"Chakra Petch", sans-serif';
      } else {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#0A0A0A';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(x, y, lit ? 8 : 6, 0, 6.2832);
        ctx.fill();
        ctx.stroke();
        ctx.font = '13px "IBM Plex Sans", sans-serif';
      }
      // On smaller canvases the project names would overlap neighbouring squares.
      const labelAbove = n.kind && w < 820;
      if ((nar || labelAbove) && !lit) return;
      if (nar) ctx.font = n.kind ? '700 13px "Chakra Petch", sans-serif' : '12px "IBM Plex Sans", sans-serif';
      const tw = ctx.measureText(n.label).width;
      const beside = x + 14 + tw > w - 6 ? x - 14 - tw : x + 14;
      const lx = Math.max(4, Math.min(w - 4 - tw, labelAbove ? x - tw / 2 : beside));
      const ly = labelAbove ? y - 23 : y;
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fillRect(lx - 3, ly - 10, tw + 6, 20);
      ctx.fillStyle = '#0A0A0A';
      ctx.textBaseline = 'middle';
      ctx.fillText(n.label, lx, ly);
      ctx.textBaseline = 'alphabetic';
    });
    ctx.globalAlpha = 1;
  });
  const P = PROJECTS[active];
  return (
    <section id="projects" className="flex items-center bg-tint" aria-labelledby="proj-h">
      <div className="mx-auto w-full max-w-7xl px-6 py-3 compact:py-page">
        <h1 id="proj-h" className="mb-1 text-[clamp(36px,min(4.6vw,6.5svh),62px)] leading-[1.02] compact:mb-3.5">
          What members are building.
        </h1>
        <p className="mb-4 max-w-3xl text-copy compact:mb-6">
          Projects are linked to the fields they draw on. Pick one to light up its connections.
        </p>
        <div className="grid grid-cols-[minmax(0,1fr)_24rem] border border-ink bg-white compact:grid-cols-1">
          <div className="relative min-h-[clamp(428px,55svh,520px)] border-r border-ink compact:border-r-0 compact:border-b">
            <canvas
              className="absolute inset-0 size-full"
              ref={cvRef}
              onPointerMove={onMove}
              onPointerLeave={() => setHovered(-1)}
              onClick={(event) => {
                const hit = projectAt(event);
                if (hit !== -1) selectProject(hit);
              }}
              role="img"
              aria-label="Graph showing how projects relate to their fields. Use the project list to select a project."
            />
          </div>
          <div className="min-w-0">
            <ul>
              {PROJECTS.map((pp, i) => (
                <li key={pp.t} className="border-b border-line">
                  <button
                    data-active={i === active ? '' : undefined}
                    className="min-h-11 w-full cursor-pointer px-4 py-2.5 text-left leading-[normal] font-semibold data-active:bg-ink data-active:text-white"
                    type="button"
                    aria-pressed={i === selected}
                    onClick={() => selectProject(i)}
                    onPointerMove={(e) => {
                      if (e.pointerType === 'mouse') setHovered(i);
                    }}
                    onPointerLeave={() => setHovered(-1)}
                    onFocus={() => {
                      setHovered(-1);
                      setFocused(i);
                    }}
                    onBlur={() => setFocused(-1)}
                  >
                    {pp.t}
                  </button>
                </li>
              ))}
            </ul>
            <div className="p-4 leading-snug" aria-live="polite">
              <h2 className="mb-2 text-[24px] leading-[1.1]">{P.t}</h2>
              <p className="mb-2.5 text-[15px] text-copy">{P.d}</p>
              <p className="text-[14px] text-muted">
                Built with {P.tech}. Draws on {P.l.map((l) => DOMAIN_NAME[l]).join(', ')}.
              </p>
            </div>
          </div>
        </div>
        {/* TODO: project leads to confirm the summaries in src/config/content.js. */}
        <p className="mt-2 text-[14px] text-muted">
          Project summaries are drafts written from the project names; the leads will confirm them.
        </p>
      </div>
    </section>
  );
}
