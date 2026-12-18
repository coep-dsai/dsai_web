import { useCallback, useRef, useState, type PointerEvent } from 'react';
import { useFrame } from '../../hooks/useFrame';
import { sizeCanvas } from '../../lib/canvas';
import { argmax } from '../../lib/math';
import { rasterize, SHAPE_EPOCHS, SHAPE_NAMES, shapeStrokes, type ShapeTrainer, type Strokes } from '../../ml/shapes';

interface PadState {
  strokes: Strokes;
  drawing: boolean;
  /** Points were added since the last classification. */
  live: boolean;
  /** The strokes are an example; the next pointer-down clears them. */
  fresh: boolean;
  frame: number;
  input: Float32Array | null;
  hid: number[] | null;
  out: number[] | null;
}

const EXAMPLES = ['Show a circle', 'Show a square', 'Show a triangle'];

export function DrawShape({ getTrainer }: { getTrainer: () => ShapeTrainer }) {
  const padRef = useRef<HTMLCanvasElement>(null);
  const viewRef = useRef<HTMLCanvasElement>(null);
  const pad = useRef<PadState>({ strokes: [], drawing: false, live: false, fresh: false, frame: 0, input: null, hid: null, out: null });
  const [guess, setGuess] = useState('');
  const [info, setInfo] = useState({ epoch: 0, acc: 0, done: false });
  const infoRef = useRef(info);

  const classify = useCallback(() => {
    const S = pad.current;
    const T = getTrainer();
    const n = S.strokes.reduce((a, st) => a + st.length, 0);
    if (n < 4) return;
    const x = rasterize(S.strokes);
    const f = T.fwd(x);
    S.input = x;
    S.hid = f.h;
    S.out = f.p;
    const k = argmax(f.p);
    const name = SHAPE_NAMES[k];
    setGuess(
      !T.done ? 'Still training, but my guess so far: ' + name : f.p[k] > 0.75 ? 'That looks like a ' + name + '.' : 'Maybe a ' + name + '? I am not sure.',
    );
  }, [getTrainer]);

  const point = (e: PointerEvent<HTMLCanvasElement>): [number, number] => {
    const r = e.currentTarget.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };

  const onDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const S = pad.current;
    if (S.fresh) {
      S.strokes = [];
      S.fresh = false;
    }
    S.drawing = true;
    S.strokes.push([point(e)]);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* not supported */
    }
  };
  const onMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const S = pad.current;
    if (!S.drawing) return;
    S.strokes[S.strokes.length - 1].push(point(e));
    S.live = true;
  };
  const onUp = () => {
    const S = pad.current;
    if (S.drawing) {
      S.drawing = false;
      classify();
    }
  };
  const clear = () => {
    const S = pad.current;
    S.strokes = [];
    S.input = null;
    S.hid = null;
    S.out = null;
    S.fresh = false;
    setGuess('');
  };
  const example = (k: number) => {
    const cv = padRef.current;
    if (!cv) return;
    const w = cv.clientWidth;
    const h = cv.clientHeight;
    const st = shapeStrokes(k, Math.random)[0];
    pad.current.strokes = [st.map(([x, y]) => [w / 2 + x * h * 0.3, h / 2 + y * h * 0.3] as [number, number])];
    pad.current.fresh = true;
    classify();
  };

  useFrame(({ still }) => {
    const T = getTrainer();
    const S = pad.current;
    if (!T.done) {
      if (still) T.trainAll();
      else T.train(7);
    }
    const cur = infoRef.current;
    if (cur.epoch !== T.epoch || cur.done !== T.done) {
      const next = { epoch: T.epoch, acc: T.acc, done: T.done };
      infoRef.current = next;
      setInfo(next);
      if (S.out) classify();
    }
    if (S.live && ++S.frame % 8 === 0) {
      classify();
      S.live = false;
    }
    drawPad(padRef.current, S);
    drawView(viewRef.current, S, T);
  });

  const guessTxt = guess || (info.done ? 'Draw something. I will guess.' : 'Learning shapes…');
  const trainTxt = info.done
    ? 'Trained here in your browser on 900 computer-drawn shapes. Accuracy on 150 shapes it never saw: ' + Math.round(info.acc * 100) + '%.'
    : 'Training on 900 computer-drawn shapes: epoch ' +
      (info.epoch + 1) +
      ' of ' +
      SHAPE_EPOCHS +
      (info.epoch ? ', accuracy so far ' + Math.round(info.acc * 100) + '%' : '') +
      '.';

  return (
    <>
      <div className="panel__col panel__col--left">
        <p className="panel__hint" id="pad-hint">
          Draw a circle, a square or a triangle here.
        </p>
        <canvas
          ref={padRef}
          className="pad"
          role="img"
          aria-label="Drawing pad. Draw a circle, a square or a triangle with your mouse, finger or pen."
          aria-describedby="pad-hint"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onLostPointerCapture={onUp}
        />
        <div className="chips">
          <button className="cb cb--solid" type="button" onClick={clear}>
            Clear
          </button>
          {EXAMPLES.map((t, k) => (
            <button key={t} className="cb cb--sm" type="button" onClick={() => example(k)}>
              {t}
            </button>
          ))}
        </div>
      </div>
      <div className="panel__col panel__col--right">
        <p role="status" className="guess">
          {guessTxt}
        </p>
        <canvas ref={viewRef} className="padview" aria-hidden="true" />
        <p className="note">{trainTxt}</p>
      </div>
    </>
  );
}

function drawPad(cv: HTMLCanvasElement | null, S: PadState) {
  const P = sizeCanvas(cv);
  if (!P) return;
  const { ctx, w, h } = P;
  ctx.strokeStyle = '#262626';
  ctx.lineWidth = 1;
  for (let x = 24; x < w; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 24; y < h; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  S.strokes.forEach((st) => {
    ctx.beginPath();
    st.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  });
  if (!S.strokes.length) {
    ctx.fillStyle = '#8A8A8A';
    ctx.font = '15px "IBM Plex Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('draw here', w / 2, h / 2);
    ctx.textAlign = 'left';
  }
}

function drawView(cv: HTMLCanvasElement | null, S: PadState, T: ShapeTrainer) {
  const V = sizeCanvas(cv);
  if (!V) return;
  const { ctx, w, h } = V;
  const narrow = w < 560;
  const cs = narrow ? Math.min(9, (w - 120) / 16) : Math.min(14, (h - 40) / 16);
  const gx = 0;
  const gy = 22;
  const hx = gx + cs * 16 + (narrow ? 40 : 70);
  const ox = narrow ? 14 : Math.min(w - 170, hx + 140);
  ctx.fillStyle = '#BDBDBD';
  ctx.font = '13px "IBM Plex Sans", sans-serif';
  ctx.fillText(narrow ? 'What it sees' : 'What it sees (16 × 16)', gx, 14);
  ctx.fillText(narrow ? 'Hidden (32)' : 'Hidden layer (32)', hx - 20, 14);
  if (!narrow) ctx.fillText('Output', ox, 14);
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      const v = S.input ? S.input[y * 16 + x] : 0;
      const g = Math.round(26 + v * 229);
      ctx.fillStyle = 'rgb(' + g + ',' + g + ',' + g + ')';
      ctx.fillRect(gx + x * cs, gy + y * cs, cs - 1, cs - 1);
    }
  const hs = cs;
  const hy = (j: number) => gy + (j % 16) * hs + hs / 2;
  const hxx = (j: number) => hx + (j < 16 ? 0 : 26);
  const oy = (k: number) => (narrow ? gy + cs * 16 + 34 + k * 40 : gy + 30 + k * ((cs * 16 - 60) / 2));
  ctx.lineWidth = 1;
  if (S.hid) {
    for (let j = 0; j < 32; j++) {
      ctx.strokeStyle = '#FFFFFF';
      ctx.globalAlpha = 0.05 + 0.25 * Math.abs(S.hid[j]);
      ctx.beginPath();
      ctx.moveTo(gx + cs * 16 + 4, gy + cs * 8);
      ctx.lineTo(hxx(j) - 7, hy(j));
      ctx.stroke();
    }
    if (!narrow)
      for (let j = 0; j < 32; j++)
        for (let k = 0; k < 3; k++) {
          const wv = T.N.W2[k * 32 + j] * S.hid[j];
          if (Math.abs(wv) < 0.4) continue;
          ctx.globalAlpha = Math.min(0.8, Math.abs(wv) * 0.4);
          ctx.setLineDash(wv < 0 ? [3, 3] : []);
          ctx.beginPath();
          ctx.moveTo(hxx(j) + 7, hy(j));
          ctx.lineTo(ox - 12, oy(k));
          ctx.stroke();
        }
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }
  for (let j = 0; j < 32; j++) {
    const v = S.hid ? S.hid[j] : 0;
    ctx.fillStyle = '#0A0A0A';
    ctx.strokeStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(hxx(j), hy(j), 6, 0, 6.2832);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = v >= 0 ? '#FFFFFF' : '#6E6E6E';
    ctx.beginPath();
    ctx.arc(hxx(j), hy(j), 5 * Math.sqrt(Math.abs(v)), 0, 6.2832);
    ctx.fill();
  }
  const best = S.out ? argmax(S.out) : -1;
  const bw = w - ox - 10;
  SHAPE_NAMES.forEach((nm, k) => {
    const p = S.out ? S.out[k] : 0;
    const y = oy(k);
    ctx.strokeStyle = '#FFFFFF';
    ctx.fillStyle = k === best ? '#FFFFFF' : '#0A0A0A';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(ox - 2, y, 9, 0, 6.2832);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = (k === best ? '600 ' : '') + '15px "IBM Plex Sans", sans-serif';
    ctx.fillText(nm, ox + 16, y - 6);
    ctx.fillStyle = '#2A2A2A';
    ctx.fillRect(ox + 16, y + 2, bw - 16, 8);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(ox + 16, y + 2, (bw - 16) * p, 8);
    ctx.font = '13px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#BDBDBD';
    ctx.textAlign = 'right';
    ctx.fillText(Math.round(p * 100) + '%', w, y - 6);
    ctx.textAlign = 'left';
  });
}
