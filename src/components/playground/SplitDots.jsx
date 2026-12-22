import { useRef, useState } from 'react';
import { useFrame } from '../../hooks/useFrame';
import { sizeCanvas } from '../../lib/canvas';
import { mlpPredict } from '../../ml/mlp';
import { hasBothColours, newSplitModel, SPLIT_PATTERNS, splitPattern, trainSplit } from '../../ml/split';

const chip =
  'min-h-11 cursor-pointer border px-3.5 text-[15px] leading-[normal] font-medium hover:bg-white hover:text-ink';
const colourButton = `${chip} inline-flex items-center gap-2 border-white aria-pressed:bg-white aria-pressed:text-ink`;
const patternButton = `${chip} border-edge`;

export function SplitDots() {
  const cvRef = useRef(null);
  const board = useRef(null);
  if (!board.current)
    board.current = {
      pts: splitPattern(0),
      m: newSplitModel(),
    };
  const [colour, setColour] = useState(0);
  const [acc, setAcc] = useState(-1);
  const accRef = useRef({
    v: -1,
    t: 0,
  });
  const [count, setCount] = useState(board.current.pts.length);
  const reset = (pts) => {
    board.current = {
      pts,
      m: newSplitModel(),
    };
    accRef.current = {
      v: -1,
      t: 0,
    };
    setAcc(-1);
    setCount(pts.length);
  };
  const onDown = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 2 - 1;
    const y = ((e.clientY - r.top) / r.height) * 2 - 1;
    if (Math.abs(x) > 0.98 || Math.abs(y) > 0.98) return;
    board.current.settled = false;
    board.current.pts.push({
      x,
      y,
      c: colour,
    });
    setCount(board.current.pts.length);
  };
  useFrame(cvRef, ({ still }) => {
    const S = sizeCanvas(cvRef.current);
    const B = board.current;
    if (!S || !B) return;
    const { ctx, w, h } = S;
    const { m, pts } = B;
    const both = hasBothColours(pts);
    if (!still) {
      trainSplit(m, pts, 6);
      B.settled = false;
    } else if (!B.settled) {
      trainSplit(m, pts, 1000);
      B.settled = true;
    }

    // Shade the board by the model's prediction (white side light, black side dark).
    const GX = Math.max(30, Math.round(w / 7));
    const GY = Math.max(24, Math.round(h / 7));
    const cw = w / GX;
    const ch = h / GY;
    const P = [];
    for (let j = 0; j <= GY; j++) {
      const row = [];
      for (let i = 0; i <= GX; i++) row.push(both ? mlpPredict(m, [(i / GX) * 2 - 1, (j / GY) * 2 - 1]) : 0.5);
      P.push(row);
    }
    for (let j = 0; j < GY; j++)
      for (let i = 0; i < GX; i++) {
        const p = (P[j][i] + P[j][i + 1] + P[j + 1][i] + P[j + 1][i + 1]) / 4;
        const v = Math.round(214 - p * 168);
        ctx.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
        ctx.fillRect(i * cw, j * ch, cw + 1, ch + 1);
      }

    // The 0.5 decision boundary, by marching squares.
    if (both) {
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.beginPath();
      const L = (a, b) => (0.5 - a) / (b - a);
      for (let j = 0; j < GY; j++)
        for (let i = 0; i < GX; i++) {
          const a = P[j][i];
          const b = P[j][i + 1];
          const c = P[j + 1][i + 1];
          const d = P[j + 1][i];
          const e = [];
          if ((a - 0.5) * (b - 0.5) < 0) e.push([(i + L(a, b)) * cw, j * ch]);
          if ((b - 0.5) * (c - 0.5) < 0) e.push([(i + 1) * cw, (j + L(b, c)) * ch]);
          if ((d - 0.5) * (c - 0.5) < 0) e.push([(i + L(d, c)) * cw, (j + 1) * ch]);
          if ((a - 0.5) * (d - 0.5) < 0) e.push([i * cw, (j + L(a, d)) * ch]);
          for (let k = 0; k + 1 < e.length; k += 2) {
            ctx.moveTo(e[k][0], e[k][1]);
            ctx.lineTo(e[k + 1][0], e[k + 1][1]);
          }
        }
      ctx.stroke();
      ctx.strokeStyle = '#0A0A0A';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    let right = 0;
    const rr = Math.max(6, Math.min(9, w / 60));
    pts.forEach((q) => {
      const x = ((q.x + 1) / 2) * w;
      const y = ((q.y + 1) / 2) * h;
      const p = both ? mlpPredict(m, [q.x, q.y]) : 0.5;
      const ok = (p > 0.5 ? 1 : 0) === q.c;
      if (ok) right++;
      ctx.beginPath();
      ctx.arc(x, y, rr, 0, 6.2832);
      ctx.fillStyle = q.c ? '#FFFFFF' : '#0A0A0A';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = q.c ? '#0A0A0A' : '#FFFFFF';
      ctx.stroke();
      if (both && !ok) {
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = q.c ? '#FFFFFF' : '#0A0A0A';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, rr + 6, 0, 6.2832);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    });
    if (!pts.length) {
      ctx.fillStyle = '#3A3A3A';
      ctx.font = '16px "IBM Plex Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Click anywhere to add a dot', w / 2, h / 2);
      ctx.textAlign = 'left';
    }
    const a = both ? Math.round((right / pts.length) * 100) : -1;
    const now = performance.now();
    if (a !== accRef.current.v && (still || now - accRef.current.t > 250)) {
      accRef.current = {
        v: a,
        t: now,
      };
      setAcc(a);
    }
  });
  const head = acc < 0 ? 'Add both colours' : acc + '% sorted';
  const note =
    acc < 0
      ? 'It needs at least one black and one white dot to learn anything.'
      : acc === 100
        ? 'Every dot is on the right side of the line. Add a tricky one and watch it adjust.'
        : 'Dots with a dashed ring are on the wrong side. Give it a second to keep learning.';
  return (
    <>
      <div className="relative h-[clamp(320px,62vw,480px)] flex-[1.6_1_440px] border-r border-copy">
        <canvas
          className="absolute inset-0 size-full cursor-crosshair touch-none"
          ref={cvRef}
          onPointerDown={onDown}
          role="img"
          aria-label={`Board of dots, ${count} placed. Click or tap to add a ${colour ? 'white' : 'black'} dot.`}
        />
      </div>
      <div className="flex min-w-0 flex-[1_1_280px] flex-col gap-5 p-5.5">
        <p className="text-[15px] text-soft">
          Click the board to drop dots. A small neural network learns, live, where the black dots end and the white ones
          begin.
        </p>
        <div>
          <p className="mb-2 font-semibold">Dot colour</p>
          <div className="flex flex-wrap gap-1.5">
            <button className={colourButton} type="button" aria-pressed={colour === 0} onClick={() => setColour(0)}>
              <span className="size-3.5 rounded-full border-2 border-white bg-ink" />
              Black
            </button>
            <button className={colourButton} type="button" aria-pressed={colour === 1} onClick={() => setColour(1)}>
              <span className="size-3.5 rounded-full border-2 border-ink bg-white ring-1 ring-white" />
              White
            </button>
          </div>
        </div>
        <div>
          <p className="mb-2 font-semibold">Start from a pattern</p>
          <div className="flex flex-wrap gap-1.5">
            {SPLIT_PATTERNS.map((t, k) => (
              <button key={t} className={patternButton} type="button" onClick={() => reset(splitPattern(k))}>
                {t}
              </button>
            ))}
            <button className={patternButton} type="button" onClick={() => reset([])}>
              Clear
            </button>
          </div>
        </div>
        <div aria-live="polite">
          <p className="font-display text-[32px] leading-[1.1] font-bold">{head}</p>
          <p className="mt-1.5 text-[14px] text-subtle">{note}</p>
        </div>
      </div>
    </>
  );
}
