import { useEffect, useRef } from 'react';
import { useFrame } from '../hooks/useFrame';
import { sizeCanvas } from '../lib/canvas';
import { createCvViz } from '../ml/viz/cv';
import { createDsViz } from '../ml/viz/ds';
import { createGenViz } from '../ml/viz/gen';
import { createMlViz } from '../ml/viz/ml';
import { createRlViz } from '../ml/viz/rl';

/**
 * Reduced motion: the clock each tile is frozen at, chosen to show its finished state.
 * ML: degree 4 (a good fit). CV: the whole feature map. Gen: the clean spiral.
 */
const STILL_T = [7, 22, 4.4, 0, 0];
const TILES = [
  {
    key: 'ml',
    t: 'Machine learning',
    d: 'Least-squares fits of rising degree. Watch the error drop, then watch the curve start memorising noise.',
  },
  {
    key: 'cv',
    t: 'Computer vision',
    d: 'A 3×3 edge kernel slides over a 16×16 image and builds a feature map, one convolution at a time.',
  },
  {
    key: 'gen',
    t: 'Generative AI',
    d: 'Diffusion in reverse: pure noise, denoised step by step into a spiral.',
  },
  {
    key: 'rl',
    t: 'Reinforcement learning',
    d: 'An agent learns a maze by Q-learning. Shading is learned value; arrows are its current policy.',
  },
  {
    key: 'ds',
    t: 'Data science',
    d: 'K-means on fresh data: assign, move the centroids, repeat until nothing changes.',
    wide: true,
  },
];

export function Fields() {
  const sectionRef = useRef(null);
  const cvs = useRef([]);
  const viz = useRef(null);
  const vt = useRef(0);
  const settled = useRef(false);
  if (!viz.current) {
    const cv = createCvViz();
    const rl = createRlViz();
    const ds = createDsViz();
    viz.current = {
      draws: [createMlViz(), cv.draw, createGenViz(), rl.draw, ds.draw],
      resetCv: cv.reset,
      settle: () => {
        rl.settle();
        ds.settle();
      },
    };
  }
  useEffect(() => {
    // The CV tile renders its "A" with Chakra Petch; redo it once the font is in.
    document.fonts?.load('700 15px "Chakra Petch"').then(
      () => viz.current?.resetCv(),
      () => {},
    );
  }, []);
  useFrame(sectionRef, ({ dt, still }) => {
    vt.current += dt;
    if (still && !settled.current) {
      settled.current = true;
      viz.current.settle();
    }
    viz.current.draws.forEach((draw, i) => {
      const S = sizeCanvas(cvs.current[i]);
      if (S) {
        draw(S.ctx, S.w, S.h, still ? STILL_T[i] : vt.current, dt);
        S.ctx.globalAlpha = 1;
      }
    });
  });
  return (
    <section ref={sectionRef} id="learn" className="mx-auto max-w-7xl px-6 pt-35" aria-labelledby="learn-h">
      <h2 id="learn-h" className="mb-3.5 text-section">
        Five fields, five live computations.
      </h2>
      <p className="mb-10 max-w-[600px] text-copy">
        Each picture below is the algorithm itself, running in your browser. These are the ideas our sessions take apart
        and rebuild.
      </p>
      <div className="grid grid-cols-3 gap-px border border-ink bg-ink compact:grid-cols-2 phone:grid-cols-1">
        {TILES.map((tile, i) => (
          <article key={tile.key} className={`bg-white p-6 ${tile.wide ? 'col-span-2 phone:col-auto' : ''}`}>
            <canvas
              className="h-[210px] w-full"
              ref={(el) => {
                cvs.current[i] = el;
              }}
              aria-hidden="true"
            />
            <h3 className="mt-4 mb-1 text-[26px]">{tile.t}</h3>
            <p className="text-[16px] text-copy">{tile.d}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
