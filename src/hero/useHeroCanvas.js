import { useCallback, useEffect, useRef, useState } from 'react';
import { useFrame } from '../hooks/useFrame';
import { sizeCanvas } from '../lib/canvas';
import { clamp, smooth } from '../lib/math';
import { makeNet } from '../ml/net';
import { buildPoints, clickInput, drawHero, HERO_SEED, HERO_SIZES, sampleLetters } from './scene';

/** Scroll progress of `track` while `stage` is pinned: 0 at the top, 1 when the track ends. */
function progress(track, stage) {
  if (!track) return 0;
  const r = track.getBoundingClientRect();
  const top = stage ? parseFloat(getComputedStyle(stage).top) || 0 : 0;
  const span = r.height - (stage ? stage.offsetHeight : 0);
  return span <= 0 ? 0 : clamp((top - r.top) / span, 0, 1);
}

export function useHeroCanvas() {
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const introRef = useRef(null);
  const S = useRef(null);
  const p = useRef(0);
  const ab = useRef({
    a: 0,
    b: 0,
  });
  const [phase, setPhase] = useState({
    a: 0,
    b: 0,
    ho: 1,
  });
  const phaseRef = useRef(phase);
  if (!S.current)
    S.current = {
      pts: buildPoints(),
      net: makeNet(HERO_SIZES, HERO_SEED),
      elapsed: 0,
      mx: -9999,
      my: -9999,
    };
  useEffect(() => {
    const st = S.current;
    // Sample only once the wordmark is needed. Invalidate a fallback sample
    // if the visitor reaches the last phase before the font finishes loading.
    document.fonts?.load('700 200px "Chakra Petch"').then(() => {
      st.lstep = null;
    }, () => {});
  }, []);
  useFrame(canvasRef, ({ dt, real, still }) => {
    const st = S.current;
    // Limit idle drift to 24 fps, keeping interactions at display refresh rate.
    st.elapsed += dt;
    const idle = !still && window.scrollY === 0 && p.current < 0.04;
    if (idle && !st.pointerMoved && st.elapsed < 1 / 24) return;
    st.pointerMoved = false;
    const elapsed = st.elapsed;
    st.elapsed = 0;
    const target = progress(trackRef.current, stageRef.current);
    p.current = still ? 0.42 : p.current + (target - p.current) * Math.min(1, real * 5);
    const a = smooth((p.current - 0.04) / 0.3);
    const b = smooth((p.current - 0.52) / 0.3);
    ab.current = {
      a,
      b,
    };
    const q = (v) => Math.round(v * 20) / 20;
    const next = {
      a: q(a),
      b: q(b),
      ho: still ? 1 : q(Math.max(0, 1 - a * 2.5)),
    };
    const cur = phaseRef.current;
    if (next.a !== cur.a || next.b !== cur.b || next.ho !== cur.ho) {
      phaseRef.current = next;
      setPhase(next);
    }
    const sz = sizeCanvas(canvasRef.current);
    if (!sz) return;
    if (b > 0 && !st.lstep) st.lstep = sampleLetters(st.pts) || 0.014;
    // The compact intro is solid white down to the start of its gradient.
    const intro = introRef.current;
    const covered = idle && window.innerWidth <= 900 ? intro.offsetTop + intro.offsetHeight : 0;
    const { hoverInput } = drawHero(sz.ctx, sz.w, sz.h, st, elapsed, a, b, still, covered);
    const cv = canvasRef.current;
    const cursor = hoverInput ? 'pointer' : 'crosshair';
    if (cv.style.cursor !== cursor) cv.style.cursor = cursor;
  });
  const onPointerMove = useCallback((e) => {
    const cv = canvasRef.current;
    if (!cv || e.pointerType === 'touch') return;
    const r = cv.getBoundingClientRect();
    S.current.mx = e.clientX - r.left;
    S.current.my = e.clientY - r.top;
    S.current.pointerMoved = true;
  }, []);
  const onPointerLeave = useCallback(() => {
    S.current.mx = -9999;
    S.current.pointerMoved = true;
  }, []);
  const onClick = useCallback((e) => {
    const { a, b } = ab.current;
    if (a < 0.8 || b > 0.3) return;
    const r = e.currentTarget.getBoundingClientRect();
    clickInput(S.current.net, e.clientX - r.left, e.clientY - r.top, r.width, r.height);
  }, []);
  return {
    trackRef,
    stageRef,
    canvasRef,
    introRef,
    phase,
    onPointerMove,
    onPointerLeave,
    onClick,
  };
}
