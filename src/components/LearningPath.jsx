import { useRef, useState } from 'react';
import { STEPS } from '../config/content';
import { useFrame } from '../hooks/useFrame';
import { sizeCanvas } from '../lib/canvas';
import { TAU } from '../lib/math';

/** The rising learning curve: fast early gains, a little wobble, a plateau near 94%. */
const learningCurve = (u) => 0.94 - 0.84 * Math.exp(-2.6 * u) - 0.05 * Math.sin(u * 19) * (1 - u);

export function LearningPath() {
  const secRef = useRef(null);
  const cvRef = useRef(null);
  const [step, setStep] = useState(0);
  const stepRef = useRef(0);
  useFrame(cvRef, ({ still }) => {
    const S = sizeCanvas(cvRef.current);
    const sec = secRef.current;
    if (!S || !sec) return;
    const { ctx, w, h } = S;
    const r = sec.getBoundingClientRect();
    const vh = window.innerHeight || 900;
    const prog = still ? 1 : Math.max(0, Math.min(1, (vh * 0.8 - r.top) / (r.height * 0.75)));
    const L = learningCurve;
    const X = (u) => u * w;
    const Yp = (u) => h - 34 - (L(u) / 0.95) * (h - 60);
    ctx.strokeStyle = '#E6E6E6';
    ctx.lineWidth = 1;
    for (let k = 1; k < 4; k++) {
      ctx.beginPath();
      ctx.moveTo(X(k / 4), 8);
      ctx.lineTo(X(k / 4), h - 26);
      ctx.stroke();
    }
    ctx.strokeStyle = '#0A0A0A';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let k = 0; k <= 200; k++) {
      const u = k / 200;
      if (k) ctx.lineTo(X(u), Yp(u));
      else ctx.moveTo(X(u), Yp(u));
    }
    ctx.stroke();
    const u = 0.04 + prog * 0.9;
    ctx.globalAlpha = 0.35;
    ctx.setLineDash([3, 4]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let k = 0; k <= 40; k++) {
      const uu = 0.02 + (u - 0.02) * (k / 40);
      if (k) ctx.lineTo(X(uu), Yp(uu) - 12);
      else ctx.moveTo(X(uu), Yp(uu) - 12);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#0A0A0A';
    ctx.beginPath();
    ctx.arc(X(u), Yp(u) - 12, 11, 0, TAU);
    ctx.fill();
    ctx.font = '13px "IBM Plex Sans", sans-serif';
    ctx.fillStyle = '#4A4A4A';
    ctx.fillText('learning', 0, 14);
    ctx.textAlign = 'right';
    ctx.fillText('weeks in the club', w, h - 6);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0A0A0A';
    ctx.font = '13px "IBM Plex Mono", monospace';
    ctx.fillText('learning ' + Math.round(L(u) * 100) + '%', Math.max(0, Math.min(w - 120, X(u) - 130)), Yp(u) - 30);
    const s = Math.min(4, Math.floor(prog * 4.4));
    if (s !== stepRef.current) {
      stepRef.current = s;
      setStep(s);
    }
  });
  return (
    <section ref={secRef} className="mx-auto max-w-7xl px-6 pt-35" aria-labelledby="path-h">
      <h2 id="path-h" className="mb-3.5 max-w-[820px] text-section">
        Start from zero. Climb from there.
      </h2>
      <p className="mb-10 max-w-[560px] text-copy">
        No prerequisites. Joining works like training a model: four steps, and each one takes your learning a little
        higher than the last.
      </p>
      <canvas ref={cvRef} className="h-[260px] w-full" aria-hidden="true" />
      <ol className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-5">
        {STEPS.map((s, i) => (
          <li
            key={s.t}
            data-active={i < step ? '' : undefined}
            className="group border-t-2 border-line pt-4 data-active:border-ink motion-safe:transition-colors motion-safe:duration-300"
          >
            <span className="inline-flex size-8 items-center justify-center border border-ink bg-white font-display font-bold group-data-active:bg-ink group-data-active:text-white motion-safe:transition-colors motion-safe:duration-300">
              {i + 1}
            </span>
            <h3 className="mt-3 mb-1.5 text-[24px] leading-[1.1]">{s.t}</h3>
            <p className="text-[16px] text-copy">{s.d}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
