import { useRef, useState } from 'react';
import { DrawShape } from './playground/DrawShape';
import { SplitDots } from './playground/SplitDots';
import { ShapeTrainer } from '../ml/shapes';

const TABS = [
  ['draw', 'Draw a shape'],
  ['build', 'Split the dots'],
];

export function Playground() {
  const [tab, setTab] = useState('draw');
  const drawPanel = useRef(null);
  const tabRefs = useRef([]);
  // The shape model lives here so its training survives switching tabs.
  const trainer = useRef(null);
  const getTrainer = () => (trainer.current ??= new ShapeTrainer());
  const onKey = (e) => {
    const i = TABS.findIndex(([k]) => k === tab);
    let n = -1;
    if (e.key === 'ArrowRight') n = (i + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') n = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = TABS.length - 1;
    if (n < 0) return;
    e.preventDefault();
    setTab(TABS[n][0]);
    tabRefs.current[n]?.focus();
  };
  return (
    <section
      id="playground"
      className="mt-35 bg-ink text-white **:focus-visible:outline-white"
      aria-labelledby="play-h"
    >
      <div className="mx-auto max-w-7xl px-6 py-30">
        <h2 id="play-h" className="mb-3.5 text-section">
          Try it yourself.
        </h2>
        <p className="mb-9 max-w-[600px] text-soft">
          Two small models you can play with. Both learn right here in your browser, from scratch.
        </p>
        <div role="tablist" aria-label="Experiments" className="flex flex-wrap border-b border-copy" onKeyDown={onKey}>
          {TABS.map(([k, label], i) => (
            <button
              key={k}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              id={'tab-' + k}
              className="min-h-12 cursor-pointer touch-manipulation px-5.5 text-[16px] leading-[normal] font-semibold aria-selected:bg-white aria-selected:text-ink aria-[selected=false]:hover:bg-divider"
              role="tab"
              type="button"
              aria-selected={tab === k}
              aria-controls={'panel-' + k}
              tabIndex={tab === k ? 0 : -1}
              onClick={() => setTab(k)}
            >
              {label}
            </button>
          ))}
        </div>
        <div
          ref={drawPanel}
          id="panel-draw"
          role="tabpanel"
          aria-labelledby="tab-draw"
          className="flex flex-wrap border-x border-b border-copy"
          hidden={tab !== 'draw'}
        >
          <DrawShape panelRef={drawPanel} getTrainer={getTrainer} />
        </div>
        <div
          id="panel-build"
          role="tabpanel"
          aria-labelledby="tab-build"
          className="flex flex-wrap border-x border-b border-copy"
          hidden={tab !== 'build'}
        >
          <SplitDots />
        </div>
      </div>
    </section>
  );
}
