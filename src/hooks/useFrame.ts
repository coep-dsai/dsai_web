import { useEffect, useRef } from 'react';
import { subscribe, type FrameFn } from '../lib/loop';

/** Run `fn` on every frame of the shared animation loop. The latest `fn` is always used. */
export function useFrame(fn: FrameFn) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => subscribe((f) => ref.current(f)), []);
}
