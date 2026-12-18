/** Seeded linear congruential generator, identical to the reference design. */

export function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/** Box–Muller standard normal sample. */
export function gauss(r) {
  return Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.2832 * r());
}

/** Smoothstep on [0, 1]. */
export function smooth(v) {
  const x = Math.max(0, Math.min(1, v));
  return x * x * (3 - 2 * x);
}

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const TAU = 6.2832;

export function argmax(a) {
  let k = 0;
  for (let i = 1; i < a.length; i++) if (a[i] > a[k]) k = i;
  return k;
}
