import { useRef, useState, type MouseEvent } from 'react';
import { DOMAIN_EDGES, DOMAINS, PROJECTS } from '../config/content';
import { useFrame } from '../hooks/useFrame';
import { sizeCanvas } from '../lib/canvas';
import { rng } from '../lib/math';

interface GNode {
  label: string;
  /** 0 = field, 1 = project */
  kind: 0 | 1;
  p: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  ph: number;
  nx: number;
  ny: number;
}

/** Fields and projects laid out once by a small force simulation (repulsion + springs). */
function buildGraph() {
  const nodes: GNode[] = [];
  const edges: [number, number][] = [];
  const idx: Record<string, number> = {};
  const node = (label: string, kind: 0 | 1, p: number): GNode => ({ label, kind, p, x: 0, y: 0, vx: 0, vy: 0, ph: 0, nx: 0, ny: 0 });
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
  return { nodes, edges, flow: edges.map(() => Math.random()) };
}

const DOMAIN_NAME = Object.fromEntries(DOMAINS);

export function Projects() {
  const cvRef = useRef<HTMLCanvasElement>(null);
  const G = useRef<ReturnType<typeof buildGraph> | null>(null);
  if (!G.current) G.current = buildGraph();
  const mouse = useRef({ x: -9999, y: -9999 });
  const [proj, setProj] = useState(0);
  const [hov, setHov] = useState(-1);
  const hovRef = useRef(-1);
  const sel = hov >= 0 ? hov : proj;
  const selRef = useRef(sel);
  selRef.current = sel;

  const setHover = (v: number) => {
    if (hovRef.current === v) return;
    hovRef.current = v;
    setHov(v);
  };
  const onMove = (e: MouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mouse.current = { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const onLeave = () => {
    mouse.current.x = -9999;
    setHover(-1);
  };

  useFrame(({ dt, clock }) => {
    const S = sizeCanvas(cvRef.current);
    if (!S) return;
    const { ctx, w, h } = S;
    const g = G.current!;
    const t = clock;
    const nar = w < 560;
    const pos = g.nodes.map(
      (n) =>
        [(nar ? 24 : 80) + n.nx * (w - (nar ? 48 : 220)) + Math.sin(t * 0.5 + n.ph) * 4, 50 + n.ny * (h - 100) + Math.cos(t * 0.4 + n.ph) * 4] as [
          number,
          number,
        ],
    );
    const { x: gmx, y: gmy } = mouse.current;
    if (gmx > -999) {
      let best = -1;
      let bd = 32 * 32;
      pos.forEach((q, k) => {
        const d = (q[0] - gmx) ** 2 + (q[1] - gmy) ** 2;
        if (d < bd && g.nodes[k].kind) {
          bd = d;
          best = k;
        }
      });
      setHover(best >= 0 ? g.nodes[best].p : -1);
      cvRef.current!.style.cursor = best >= 0 ? 'pointer' : 'default';
    }
    const act = g.nodes.findIndex((n) => n.kind && n.p === selRef.current);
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
      // Narrow screens: label only the lit nodes, and keep labels inside the canvas.
      if (nar && !lit) return;
      if (nar) ctx.font = n.kind ? '700 13px "Chakra Petch", sans-serif' : '12px "IBM Plex Sans", sans-serif';
      const tw = ctx.measureText(n.label).width;
      let lx = x + 14 + tw > w - 6 ? x - 14 - tw : x + 14;
      lx = Math.max(4, Math.min(w - 4 - tw, lx));
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fillRect(lx - 3, y - 10, tw + 6, 20);
      ctx.fillStyle = '#0A0A0A';
      ctx.textBaseline = 'middle';
      ctx.fillText(n.label, lx, y);
      ctx.textBaseline = 'alphabetic';
    });
    ctx.globalAlpha = 1;
  });

  const P = PROJECTS[sel];
  return (
    <section id="projects" className="projects" aria-labelledby="proj-h">
      <div className="wrap projects__in">
        <h2 id="proj-h" className="h2">
          What members are building.
        </h2>
        <p className="lede">Projects are linked to the fields they draw on. Pick one to light up its connections.</p>
        <div className="proj">
          <div className="proj__graph">
            <canvas
              ref={cvRef}
              onMouseMove={onMove}
              onMouseLeave={onLeave}
              onClick={() => hovRef.current >= 0 && setProj(hovRef.current)}
              aria-hidden="true"
            />
          </div>
          <div className="proj__side">
            <ul className="proj__list">
              {PROJECTS.map((pp, i) => (
                <li key={pp.t}>
                  <button
                    className={'pl' + (i === sel ? ' is-sel' : '')}
                    type="button"
                    aria-pressed={i === proj}
                    onClick={() => setProj(i)}
                    onMouseEnter={() => setHover(i)}
                    onFocus={() => setHover(i)}
                    onMouseLeave={() => setHover(-1)}
                    onBlur={() => setHover(-1)}
                  >
                    {pp.t}
                  </button>
                </li>
              ))}
            </ul>
            <div className="proj__detail" aria-live="polite">
              <h3>{P.t}</h3>
              <p>{P.d}</p>
              <p>
                Built with {P.tech}. Draws on {P.l.map((l) => DOMAIN_NAME[l]).join(', ')}.
              </p>
            </div>
          </div>
        </div>
        {/* TODO: project leads to confirm the summaries in src/config/content.ts. */}
        <p className="fineprint">Project summaries are drafts written from the project names; the leads will confirm them.</p>
      </div>
    </section>
  );
}
