/**
 * The page's single requestAnimationFrame loop. Every canvas subscribes here
 * instead of running its own loop.
 */
export interface FrameInfo {
  /** Seconds since last frame, 0 when reduced motion is on. */
  dt: number;
  /** Real seconds since last frame (capped at 0.05), even with reduced motion. */
  real: number;
  /** requestAnimationFrame timestamp. */
  t: number;
  /** Accumulated animation clock (only advances when motion is allowed). */
  clock: number;
  /** True when the user prefers reduced motion. */
  still: boolean;
}

export type FrameFn = (f: FrameInfo) => void;

const subs = new Set<FrameFn>();
let raf = 0;
let last = 0;
let clock = 0;
let still = false;
let mq: MediaQueryList | null = null;

function onMq(e: MediaQueryListEvent) {
  still = e.matches;
}

export function prefersStill(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function tick(t: number) {
  raf = requestAnimationFrame(tick);
  const real = Math.min(0.05, (t - last) / 1000);
  last = t;
  const dt = still ? 0 : real;
  clock += dt;
  const info: FrameInfo = { dt, real, t, clock, still };
  subs.forEach((fn) => fn(info));
}

function start() {
  if (raf) return;
  if (window.matchMedia) {
    mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    still = mq.matches;
    mq.addEventListener?.('change', onMq);
  }
  last = performance.now();
  raf = requestAnimationFrame(tick);
}

function stop() {
  cancelAnimationFrame(raf);
  raf = 0;
  mq?.removeEventListener?.('change', onMq);
  mq = null;
}

export function subscribe(fn: FrameFn): () => void {
  subs.add(fn);
  start();
  return () => {
    subs.delete(fn);
    if (!subs.size) stop();
  };
}
