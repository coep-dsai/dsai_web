import { useEffect, useRef } from 'react';
import { subscribe } from '../lib/loop';

/** Run `fn` on every frame of the shared animation loop. The latest `fn` is always used. */
export function useFrame(fn) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => subscribe((f) => ref.current(f)), []);
}
