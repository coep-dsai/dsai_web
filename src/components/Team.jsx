import { useRef } from 'react';
import { PHOTOS } from '../config/content';
import { useHref } from 'react-router';
import { useFrame } from '../hooks/useFrame';
import { sizeCanvas } from '../lib/canvas';
import { rng } from '../lib/math';

const TEAM_SIZE = 66;
function teamDots() {
  const r = rng(66);
  return Array.from(
    {
      length: TEAM_SIZE,
    },
    () => {
      const a = r() * 6.2832;
      const d = Math.sqrt(r());
      return {
        x: 0.5 + Math.cos(a) * d * 0.46,
        y: 0.5 + Math.sin(a) * d * 0.42,
        ph: r() * 6.28,
        sp: 0.4 + r() * 0.6,
      };
    },
  );
}

export function Team() {
  const root = useHref('/');
  const cvRef = useRef(null);
  const T = useRef(null);
  if (!T.current) T.current = teamDots();
  const mouse = useRef({
    x: -9999,
    y: -9999,
  });
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    mouse.current = {
      x: e.clientX - r.left,
      y: e.clientY - r.top,
    };
  };
  const onLeave = () => {
    mouse.current.x = -9999;
  };
  useFrame(({ clock: t }) => {
    const S = sizeCanvas(cvRef.current);
    if (!S) return;
    const { ctx, w, h } = S;
    const P = T.current.map((p) => [
      p.x * w + Math.sin(t * p.sp + p.ph) * 14,
      p.y * h + Math.cos(t * p.sp * 0.8 + p.ph) * 10,
    ]);
    const R = Math.min(140, w / 6);
    ctx.strokeStyle = '#0A0A0A';
    ctx.lineWidth = 0.8;
    for (let i = 0; i < P.length; i++)
      for (let k = i + 1; k < P.length; k++) {
        const d = Math.hypot(P[i][0] - P[k][0], P[i][1] - P[k][1]);
        if (d < R) {
          ctx.globalAlpha = (1 - d / R) * 0.35;
          ctx.beginPath();
          ctx.moveTo(P[i][0], P[i][1]);
          ctx.lineTo(P[k][0], P[k][1]);
          ctx.stroke();
        }
      }
    const { x: mx, y: my } = mouse.current;
    if (mx > -999) {
      for (const q of P) {
        const d = Math.hypot(q[0] - mx, q[1] - my);
        if (d < 200) {
          ctx.globalAlpha = (1 - d / 200) * 0.8;
          ctx.beginPath();
          ctx.moveTo(mx, my);
          ctx.lineTo(q[0], q[1]);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#0A0A0A';
      ctx.beginPath();
      ctx.arc(mx, my, 5, 0, 6.2832);
      ctx.fill();
    }
    ctx.fillStyle = '#0A0A0A';
    ctx.globalAlpha = 0.9;
    P.forEach((q) => {
      ctx.beginPath();
      ctx.arc(q[0], q[1], 4, 0, 6.2832);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  });
  return (
    <section id="team" className="mx-auto max-w-7xl px-6 py-page" aria-labelledby="team-h">
      <h1 id="team-h" className="mb-3.5 text-section">
        66 people built this club.
      </h1>
      <p className="mb-9 max-w-[600px] text-copy">
        One dot for each student and faculty member on the team lists since 2018. Move your mouse through them: nobody
        here builds alone.
      </p>
      <div className="relative h-[420px] border border-ink">
        <canvas
          className="absolute inset-0 size-full"
          ref={cvRef}
          onMouseMove={onMove}
          onMouseLeave={onLeave}
          aria-hidden="true"
        />
      </div>
      <ul
        className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4 phone:grid-cols-2 phone:gap-3"
        aria-label="Club events"
      >
        {PHOTOS.map((photo) => {
          const p = {
            ...photo,
            src: root + photo.src.slice(1),
          };
          return (
            <li key={p.src}>
              <figure>
                <picture>
                  <source
                    type="image/avif"
                    srcSet={`${p.src}-640.avif 640w, ${p.src}-1200.avif 1200w`}
                    sizes="(max-width: 600px) 50vw, 25vw"
                  />
                  <source
                    type="image/webp"
                    srcSet={`${p.src}-640.webp 640w, ${p.src}-1200.webp 1200w`}
                    sizes="(max-width: 600px) 50vw, 25vw"
                  />
                  <img
                    className="aspect-3/2 h-auto w-full bg-tint object-cover grayscale hover:filter-none motion-safe:transition-[filter] motion-safe:duration-400"
                    src={`${p.src}-640.jpg`}
                    srcSet={`${p.src}-640.jpg 640w, ${p.src}-1200.jpg 1200w`}
                    sizes="(max-width: 600px) 50vw, 25vw"
                    width={p.w}
                    height={p.h}
                    alt={p.alt}
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
                <figcaption className="mt-2 text-[14px] text-muted">{p.caption}</figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
