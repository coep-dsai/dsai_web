// All visible canvases share one clock. With reduced motion, only redraw on
// interaction, layout changes, font loads and pending training work.
const subscribers = new Set();
const events = [
  'resize',
  'scroll',
  'pointermove',
  'pointerout',
  'pointerdown',
  'pointerup',
  'click',
  'keydown',
  'focusin',
  'focusout',
  'toggle',
];
let frame;
let last = 0;
let clock = 0;
let motion;

function requestFrame() {
  if (frame == null && subscribers.size) frame = requestAnimationFrame(tick);
}

function tick(time) {
  frame = null;
  const still = motion.matches;
  const real = Math.min(0.05, (time - last) / 1000);
  const dt = still ? 0 : real;
  last = time;
  clock += dt;
  const info = { dt, real, clock, still, requestFrame };
  subscribers.forEach((draw) => draw(info));
  if (!still) requestFrame();
}

function watchMotion() {
  for (const name of events) {
    if (motion.matches) window.addEventListener(name, requestFrame, { capture: true, passive: true });
    else window.removeEventListener(name, requestFrame, true);
  }
  requestFrame();
}

export function subscribe(draw) {
  subscribers.add(draw);
  if (subscribers.size === 1) {
    motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    motion.addEventListener('change', watchMotion);
    document.fonts.addEventListener('loadingdone', requestFrame);
    last = performance.now();
    watchMotion();
  }
  requestFrame();

  return () => {
    subscribers.delete(draw);
    if (subscribers.size) return;
    cancelAnimationFrame(frame);
    frame = null;
    motion.removeEventListener('change', watchMotion);
    document.fonts.removeEventListener('loadingdone', requestFrame);
    for (const name of events) window.removeEventListener(name, requestFrame, true);
  };
}
