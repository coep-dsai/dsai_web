/** Tabular Q-learning in a 9×6 grid maze. */
export const MAZE_W = 9;
export const MAZE_H = 6;
export const GOAL: [number, number] = [8, 0];
export const START: [number, number] = [0, 5];
const WALLS = new Set(['3,0', '3,1', '3,2', '6,3', '6,4', '6,5', '1,4', '2,4']);
const MOVES: [number, number][] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

export class QLearner {
  Q = new Float32Array(MAZE_W * MAZE_H * 4);
  s: [number, number] = [START[0], START[1]];
  eps = 0.4;
  episodes = 0;
  steps = 0;
  constructor(private rand: () => number = Math.random) {}

  isWall(x: number, y: number) {
    return WALLS.has(x + ',' + y);
  }

  best(x: number, y: number): number {
    const Q = this.Q;
    const o = (y * MAZE_W + x) * 4;
    let k = 0;
    for (let a = 1; a < 4; a++) if (Q[o + a] > Q[o + k]) k = a;
    return k;
  }

  value(x: number, y: number): number {
    const o = (y * MAZE_W + x) * 4;
    return Math.max(this.Q[o], this.Q[o + 1], this.Q[o + 2], this.Q[o + 3]);
  }

  /** One ε-greedy step with α = 0.5, γ = 0.95, reward 1 at the goal and -0.01 per step. */
  learn(): void {
    const [x, y] = this.s;
    const a = this.rand() < this.eps ? Math.floor(this.rand() * 4) : this.best(x, y);
    let nx = x + MOVES[a][0];
    let ny = y + MOVES[a][1];
    if (nx < 0 || ny < 0 || nx >= MAZE_W || ny >= MAZE_H || this.isWall(nx, ny)) {
      nx = x;
      ny = y;
    }
    const done = nx === GOAL[0] && ny === GOAL[1];
    const mq = this.value(nx, ny);
    const i = (y * MAZE_W + x) * 4 + a;
    this.Q[i] += 0.5 * ((done ? 1 : -0.01) + (done ? 0 : 0.95 * mq) - this.Q[i]);
    const timeout = ++this.steps > 200;
    this.s = done || timeout ? [START[0], START[1]] : [nx, ny];
    if (done || timeout) {
      this.episodes++;
      this.steps = 0;
      this.eps = Math.max(0.05, this.eps * 0.97);
    }
  }
}

export function createRlViz() {
  const q = new QLearner();
  let acc = 0;
  const INK = '#0A0A0A';
  /** Reduced motion: train until the policy is settled, then show that final state. */
  const settle = () => {
    for (let i = 0; i < 40_000; i++) q.learn();
    q.s = [START[0], START[1]];
  };
  const draw = (ctx: CanvasRenderingContext2D, w: number, h: number, _t: number, dt: number) => {
    acc += dt * 30;
    while (acc > 1) {
      acc--;
      q.learn();
    }
    const C = MAZE_W;
    const Rr = MAZE_H;
    const cs = Math.min((w - 12) / C, (h - 30) / Rr);
    const ox = (w - cs * C) / 2;
    const oy = 4;
    let vm = 1e-6;
    for (let i = 0; i < q.Q.length; i++) vm = Math.max(vm, q.Q[i]);
    for (let y = 0; y < Rr; y++)
      for (let x = 0; x < C; x++) {
        const X = ox + x * cs;
        const Y = oy + y * cs;
        if (q.isWall(x, y)) {
          ctx.fillStyle = INK;
          ctx.fillRect(X, Y, cs, cs);
          continue;
        }
        const v = Math.max(0, q.value(x, y)) / vm;
        ctx.fillStyle = 'rgba(10,10,10,' + (v * 0.4).toFixed(3) + ')';
        ctx.fillRect(X, Y, cs, cs);
        ctx.strokeStyle = 'rgba(10,10,10,0.15)';
        ctx.strokeRect(X, Y, cs, cs);
        if (v > 0.02 && !(x === GOAL[0] && y === GOAL[1])) {
          const a = q.best(x, y);
          const cx = X + cs / 2;
          const cy = Y + cs / 2;
          const M = MOVES[a];
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(cx - M[0] * cs * 0.22, cy - M[1] * cs * 0.22);
          ctx.lineTo(cx + M[0] * cs * 0.22, cy + M[1] * cs * 0.22);
          ctx.stroke();
          ctx.lineWidth = 1;
          ctx.fillStyle = INK;
          ctx.fillRect(cx + M[0] * cs * 0.22 - 2, cy + M[1] * cs * 0.22 - 2, 4, 4);
        }
      }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.strokeRect(ox + GOAL[0] * cs + 3, oy + GOAL[1] * cs + 3, cs - 6, cs - 6);
    ctx.lineWidth = 1;
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(ox + q.s[0] * cs + cs / 2, oy + q.s[1] * cs + cs / 2, cs * 0.26, 0, 6.2832);
    ctx.fill();
    ctx.font = '12px "IBM Plex Mono", monospace';
    ctx.fillText('episode ' + q.episodes + '   exploring ' + Math.round(q.eps * 100) + '%', ox, oy + cs * Rr + 18);
  };
  return { draw, settle };
}
