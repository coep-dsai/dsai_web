import { useEffect, useRef } from 'react';
import { subscribe } from '../lib/loop';

/** Subscribe only while the canvas or its containing section is near the viewport. */
export function useFrame(target, fn) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    const draw = (frame) => ref.current(frame);
    if (!window.IntersectionObserver) return subscribe(draw);

    let unsubscribe;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        unsubscribe ??= subscribe(draw);
      } else {
        unsubscribe?.();
        unsubscribe = undefined;
      }
    }, { rootMargin: '200px 0px' });
    observer.observe(target.current);
    return () => {
      observer.disconnect();
      unsubscribe?.();
    };
  }, [target]);
}
