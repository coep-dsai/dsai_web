export interface Sized {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
}

/**
 * Prepare a canvas for one frame. Returns null when the canvas has no size or is
 * more than 50px outside the viewport, so off-screen canvases cost nothing.
 * Resizes the backing store for devicePixelRatio (capped at 2) whenever the CSS
 * size changes, which also covers window resizes.
 */
export function sizeCanvas(cv: HTMLCanvasElement | null): Sized | null {
  if (!cv) return null;
  const w = cv.clientWidth;
  const h = cv.clientHeight;
  if (!w || !h) return null;
  const r = cv.getBoundingClientRect();
  const vh = window.innerHeight || 900;
  if (r.bottom < -50 || r.top > vh + 50) return null;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const bw = Math.round(w * dpr);
  const bh = Math.round(h * dpr);
  if (cv.width !== bw || cv.height !== bh) {
    cv.width = bw;
    cv.height = bh;
  }
  const ctx = cv.getContext('2d');
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.globalAlpha = 1;
  return { ctx, w, h };
}
