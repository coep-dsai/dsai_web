
import { useRef } from 'react';
import { drawNet } from '../hero/drawNet';
import { useFrame } from '../hooks/useFrame';
import { sizeCanvas } from '../lib/canvas';
import { layoutNet, makeNet, tickNet } from '../ml/net';

const JOIN_SIZES = [6, 8, 6, 1];
const JOIN_SEED = 33;

export function Join() {
  const cvRef = useRef(null);
  const net = useRef(null);

  if (!net.current) net.current = makeNet(JOIN_SIZES, JOIN_SEED);

  const sel = useRef({
    cycle: -1,
    ids: [],
    t0: 0,
  });

  // Original neural-network animation — preserved.
  useFrame(cvRef, ({ dt, clock, still }) => {
    const S = sizeCanvas(cvRef.current);
    if (!S) return;

    const { ctx, w, h } = S;
    const N = net.current;

    tickNet(N, dt, still);

    const L = N.sizes.length;
    const rr = Math.min(52, Math.min(w, h) * 0.11);
    const narrow = w < 560;

    const lay = layoutNet(
      N.sizes,
      26,
      w - rr * 2.4,
      h * 0.08,
      narrow ? h * 0.74 : h * 0.8,
    );

    const r = Math.min(11, lay.sp * 0.34);
    const o = lay.pos[L - 1][0];
    const p = (N.ph >= L - 1 ? N.acts : N.prev)[L - 1][0];

    drawNet(
      ctx,
      N,
      lay.pos,
      N.sizes.map((_, l) => (l === L - 1 ? rr : r)),
      {
        ink: '#FFFFFF',
        paper: '#0A0A0A',
        grey: '#6E6E6E',
        alpha: 1,
        noRings: true,
        still,
      },
    );

    // Highlight 2–3 random neurons on each forward pass.
    const J = sel.current;

    if (J.cycle !== N.cycle) {
      const n = N.sizes[L - 2];
      const k = 2 + Math.floor(Math.random() * 2);

      const pool = Array.from(
        { length: n },
        (_, i) => i,
      );

      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }

      sel.current = {
        cycle: N.cycle,
        ids: pool.slice(0, k),
        t0: clock,
      };
    }

    const age = clock - sel.current.t0;
    const hl = lay.pos[L - 2];

    sel.current.ids.forEach((i, n) => {
      const q = hl[i];
      const dx = o[0] - q[0];
      const dy = o[1] - q[1];
      const dd = Math.hypot(dx, dy);

      const ex = o[0] - (dx / dd) * rr;
      const ey = o[1] - (dy / dd) * rr;

      ctx.globalAlpha = 0.95;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(q[0], q[1]);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(q[0], q[1], r + 6, 0, 6.2832);
      ctx.stroke();

      if (!still) {
        const s2 = (age * 0.9 + n * 0.33) % 1;

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(
          q[0] + (ex - q[0]) * s2,
          q[1] + (ey - q[1]) * s2,
          4.5,
          0,
          6.2832,
        );
        ctx.fill();
      }
    });

    // Output node: ŷ.
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(o[0], o[1], rr, 0, 6.2832);
    ctx.fill();

    // Progress ring.
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(
      o[0],
      o[1],
      rr + 9,
      -Math.PI / 2,
      -Math.PI / 2 + p * 6.2832,
    );
    ctx.stroke();

    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(o[0], o[1], rr + 9, 0, 6.2832);
    ctx.stroke();

    // Draw y symbol.
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#0A0A0A';
    ctx.font =
      '700 ' + Math.round(rr * 1.05) + 'px "IBM Plex Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('y', o[0], o[1] + rr * 0.12);

    // Draw the hat above y.
    ctx.textBaseline = 'alphabetic';
    ctx.strokeStyle = '#0A0A0A';
    ctx.lineWidth = Math.max(2.5, rr * 0.08);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(o[0] - rr * 0.22, o[1] - rr * 0.42);
    ctx.lineTo(o[0], o[1] - rr * 0.62);
    ctx.lineTo(o[0] + rr * 0.22, o[1] - rr * 0.42);
    ctx.stroke();
    ctx.lineCap = 'butt';

    // Output equation.
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '13px "IBM Plex Mono", monospace';

    const eq = 'ŷ = σ(w·h + b) = ' + p.toFixed(2);

    if (narrow) {
      ctx.fillText(eq, w / 2, h - 30);
    } else {
      ctx.textAlign = 'right';
      ctx.fillText(eq, w - 4, o[1] + rr + 40);
    }

    // Layer labels.
    ctx.textAlign = 'left';
    ctx.fillStyle = '#BDBDBD';
    ctx.font = '13px "IBM Plex Sans", sans-serif';

    ['input x', 'hidden h¹', 'hidden h²'].forEach((t2, l) =>
      ctx.fillText(t2, lay.pos[l][0][0], h - 8),
    );
  });

  return (
    <section
      id="join"
      className="bg-ink text-white **:focus-visible:outline-white"
      aria-labelledby="join-h"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-10 px-6 py-27.5 phone:gap-6 phone:px-5 phone:py-12">

        {/* LEFT SIDE: Membership information */}
        <div className="min-w-0 flex-[1_1_420px]">

          <h2
            id="join-h"
            className="mb-4 text-[clamp(60px,9vw,120px)] leading-[0.95]"
          >
            ŷ = you.
          </h2>

          <p className="mb-5 max-w-[440px] text-[19px] text-soft">
            Every forward pass ends in one output.
            This one is waiting for the next member.
          </p>

          {/* Membership highlights */}
          <div className="mb-8 flex flex-wrap gap-3 text-sm font-medium">
            <span className="border border-edge px-4 py-2">
              All branches welcome
            </span>

            <span className="border border-edge px-4 py-2">
              100% Free membership
            </span>
          </div>

          {/* Selection process */}
          <div id="selection-process" className="scroll-mt-24">

            <h3 className="mb-5 text-xl font-semibold">
              How to become a member
            </h3>

            <ol className="grid gap-4">
              {[
                {
                  number: '01',
                  title: 'Technical test',
                  description:
                    'Show your technical knowledge and problem-solving skills.',
                },
                {
                  number: '02',
                  title: 'Personal interview',
                  description:
                    'Share your interests and enthusiasm for AI and data science.',
                },
                {
                  number: '03',
                  title: 'Get selected',
                  description:
                    'Selected candidates become official DSAI members.',
                },
                {
                  number: '04',
                  title: 'Join the community',
                  description:
                    'Get access to the members-only WhatsApp group.',
                },
              ].map((step) => (
                <li
                  key={step.number}
                  className="group flex gap-4 border-b border-edge pb-4 motion-safe:transition-transform motion-safe:duration-200 hover:translate-x-1"
                >
                  <span className="font-mono text-sm text-soft">
                    {step.number}
                  </span>

                  <div>
                    <h4 className="font-semibold">
                      {step.title}
                    </h4>

                    <p className="mt-1 text-sm text-soft">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* RIGHT SIDE: Original animated neural network */}
        <div className="relative h-[460px] min-w-0 flex-[1.2_1_480px] phone:h-[clamp(300px,90vw,400px)]">
          <canvas
            ref={cvRef}
            className="h-full w-full"
            aria-hidden="true"
          />
        </div>

      </div>
    </section>
  );
}
