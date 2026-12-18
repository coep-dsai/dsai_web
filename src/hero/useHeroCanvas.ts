import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import { useFrame } from '../hooks/useFrame';
import { sizeCanvas } from '../lib/canvas';
import { clamp, smooth } from '../lib/math';
import { makeNet } from '../ml/net';
import { buildPoints, clickInput, drawHero, HERO_SEED, HERO_SIZES, sampleLetters, type HeroState } from './scene';

export interface HeroPhase {
  /** Network phase 0..1 (quantised to 0.05). */
  a: number;
  /** Wordmark phase 0..1 (quantised to 0.05). */
  b: number;
  /** Hero text opacity (quantised to 0.05). */
  ho: number;
}

/** Scroll progress of `track` while `stage` is pinned: 0 at the top, 1 when the track ends. */
function progress(track: HTMLElement | null, stage: HTMLElement | null): number {
  if (!track) return 0;
  const r = track.getBoundingClientRect();
  const top = stage ? parseFloat(getComputedStyle(stage).top) || 0 : 0;
  const span = r.height - (stage ? stage.offsetHeight : 0);
  return span <= 0 ? 0 : clamp((top - r.top) / span, 0, 1);
}

export function useHeroCanvas() {
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const S = useRef<HeroState | null>(null);
  const p = useRef(0);
  const ab = useRef({ a: 0, b: 0 });
  const [phase, setPhase] = useState<HeroPhase>({ a: 0, b: 0, ho: 1 });
  const phaseRef = useRef(phase);

  if (!S.current) S.current = { pts: buildPoints(), net: makeNet(HERO_SIZES, HERO_SEED), lstep: 0.014, mx: -9999, my: -9999 };

  useEffect(() => {
    const st = S.current!;
    const resample = () => {
      const step = sampleLetters(st.pts);
      if (step) st.lstep = step;
    };
    resample();
    document.fonts?.load('700 200px "Chakra Petch"').then(resample, () => {});
  }, []);

  useFrame(({ dt, real, still }) => {
    const target = progress(trackRef.current, stageRef.current);
    p.current = still ? target : p.current + (target - p.current) * Math.min(1, real * 5);
    const a = smooth((p.current - 0.04) / 0.3);
    const b = smooth((p.current - 0.52) / 0.3);
    ab.current = { a, b };
    const q = (v: number) => Math.round(v * 20) / 20;
    const next = { a: q(a), b: q(b), ho: q(Math.max(0, 1 - a * 2.5)) };
    const cur = phaseRef.current;
    if (next.a !== cur.a || next.b !== cur.b || next.ho !== cur.ho) {
      phaseRef.current = next;
      setPhase(next);
    }
    const sz = sizeCanvas(canvasRef.current);
    if (!sz) return;
    const { hoverInput } = drawHero(sz.ctx, sz.w, sz.h, S.current!, dt, a, b, still);
    const cv = canvasRef.current!;
    const cursor = hoverInput ? 'pointer' : 'crosshair';
    if (cv.style.cursor !== cursor) cv.style.cursor = cursor;
  });

  const onPointerMove = useCallback((e: PointerEvent<HTMLElement>) => {
    const cv = canvasRef.current;
    if (!cv || e.pointerType === 'touch') return;
    const r = cv.getBoundingClientRect();
    S.current!.mx = e.clientX - r.left;
    S.current!.my = e.clientY - r.top;
  }, []);

  const onPointerLeave = useCallback(() => {
    S.current!.mx = -9999;
  }, []);

  const onClick = useCallback((e: MouseEvent<HTMLCanvasElement>) => {
    const { a, b } = ab.current;
    if (a < 0.8 || b > 0.3) return;
    const r = e.currentTarget.getBoundingClientRect();
    clickInput(S.current!.net, e.clientX - r.left, e.clientY - r.top, r.width, r.height);
  }, []);

  return { trackRef, stageRef, canvasRef, phase, onPointerMove, onPointerLeave, onClick };
}
