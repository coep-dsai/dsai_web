import { describe, expect, it } from 'vitest';
import { argmax, rng } from '../lib/math';
import { mlpFwd, mlpInit, mlpPredict } from './mlp';
import { fwd, makeNet } from './net';
import { rasterize, SHAPE_NAMES, shapeInput, shapeStrokes, ShapeTrainer } from './shapes';
import { newSplitModel, splitAccuracy, splitPattern, trainSplit } from './split';
import { convolve, SOBEL_X } from './viz/cv';
import { KMeans } from './viz/ds';
import { alphaBar } from './viz/gen';
import { polyEval, polyfit } from './viz/ml';
import { QLearner } from './viz/rl';

const isProb = (p) => Number.isFinite(p) && p >= 0 && p <= 1;
describe('forward passes return valid probabilities', () => {
  it('hero network softmax sums to 1', () => {
    const net = makeNet([5, 8, 8, 6, 3], 21);
    for (let i = 0; i < 50; i++) {
      fwd(net);
      const out = net.acts[4];
      expect(out).toHaveLength(3);
      out.forEach((p) => expect(isProb(p)).toBe(true));
      expect(out.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9);
    }
  });
  it('join network sigmoid output is in [0, 1]', () => {
    const net = makeNet([6, 8, 6, 1], 33);
    for (let i = 0; i < 50; i++) {
      fwd(net);
      expect(isProb(net.acts[3][0])).toBe(true);
    }
  });
  it('dot MLP sigmoid output is in [0, 1], even for extreme inputs', () => {
    const m = mlpInit([2, 10, 10, 1], 5);
    for (const x of [
      [0, 0],
      [1, -1],
      [1e6, -1e6],
    ]) {
      const acts = mlpFwd(m, x);
      expect(acts).toHaveLength(4);
      expect(isProb(acts[3][0])).toBe(true);
    }
  });
  it('shape model softmax sums to 1', () => {
    const t = new ShapeTrainer();
    const { p, h } = t.fwd(shapeInput(shapeStrokes(0, rng(1))));
    expect(h).toHaveLength(32);
    p.forEach((v) => expect(isProb(v)).toBe(true));
    expect(p[0] + p[1] + p[2]).toBeCloseTo(1, 9);
  });
});
describe('shape classifier', () => {
  it('spreads example generation across training frames', () => {
    const t = new ShapeTrainer();
    expect(t.data).toHaveLength(0);
    let time = 0;
    t.train(10, () => time++);
    expect(t.data.length).toBeGreaterThan(0);
    expect(t.data.length).toBeLessThan(10);
    expect(t.epoch).toBe(0);
  });
  it('waits for an outline instead of guessing from a dot, straight line or two sides', () => {
    expect(shapeInput([])).toBeNull();
    expect(shapeInput([[[12, 30], [12, 30]]])).toBeNull();
    expect(shapeInput([[[0, 0], [30, 29], [50, 50], [80, 81]]])).toBeNull();
    expect(shapeInput([[[0, 0], [80, 0], [80, 80]]])).toBeNull();
  });
  it('recognises uneven outlines, separate edges and stray marks across rotations', () => {
    // Independent fixtures rather than samples from the training generator.
    const examples = [
      ['circle', [
        [[2, 41], [7, 32], [19, 27], [30, 26], [40, 29], [48, 36], [53, 45],
          [52, 52], [45, 61], [33, 64], [20, 62], [8, 55], [4, 47]],
        [[110, 100], [120, 130]],
      ]],
      ['square', [
        [[38, 8], [74, 27]], [[75, 30], [58, 66]], [[56, 68], [19, 50]],
        [[18, 48], [35, 9]], [[198, 200], [198, 199]],
      ]],
      ['square', [[[13, 25], [117, 10], [128, 70], [9, 66], [13, 24]]]],
      ['triangle', [[[10, 10], [18, 110], [153, 103], [14, 12]]]],
      ['triangle', [[[45, 0], [20, 45]], [[18, 48], [90, 55]], [[89, 54], [48, 1]]]],
    ];
    const trainer = new ShapeTrainer();
    trainer.trainAll();
    for (const [name, strokes] of examples) {
      for (let i = 0; i < 12; i++) {
        const c = Math.cos(i * Math.PI / 6);
        const s = Math.sin(i * Math.PI / 6);
        const rotated = strokes.map((stroke) => stroke.map(([x, y]) => [x * c - y * s, x * s + y * c]));
        const input = shapeInput(rotated);
        expect(input).not.toBeNull();
        const prediction = argmax(trainer.fwd(input).p);
        expect(SHAPE_NAMES[prediction]).toBe(name);
      }
    }
  });
  it('rasterises a stroke to a 16×16 image in [0, 1] with ink in it', () => {
    const img = rasterize(shapeStrokes(0, rng(1)));
    expect(img).toHaveLength(256);
    expect(Math.max(...img)).toBeGreaterThan(0.5);
    img.forEach((v) => expect(v >= 0 && v <= 1).toBe(true));
  });
  it('reaches at least 95% accuracy on the 150 held-out shapes', () => {
    const t = new ShapeTrainer();
    t.trainAll(rng(123));
    expect(t.data).toHaveLength(900);
    expect(t.test).toHaveLength(150);
    expect(t.epoch).toBe(12);
    expect(t.acc).toBeGreaterThanOrEqual(0.95);
  }, 30_000);
});
describe('split the dots', () => {
  // ~3 s of training in the page is 60 fps × 6 steps per frame ≈ 1000 steps.
  const STEPS = 1000;
  for (const [name, k] of [
    ['Ring', 1],
    ['Corners', 2],
  ]) {
    it(`sorts the ${name} pattern 100% within a few seconds of training`, () => {
      for (const salt of [0, 1, 2, 3, 4]) {
        const pts = splitPattern(k, salt * 97);
        let best = 0;
        for (const seed of [5]) {
          const m = newSplitModel(seed + salt);
          trainSplit(m, pts, STEPS);
          best = Math.max(best, splitAccuracy(m, pts));
        }
        expect(best, `${name} salt ${salt}`).toBe(1);
      }
    });
  }
  it('does not train without both colours', () => {
    const m = newSplitModel(5);
    const before = mlpPredict(m, [0.3, 0.3]);
    trainSplit(
      m,
      [
        {
          x: 0,
          y: 0,
          c: 0,
        },
      ],
      50,
    );
    expect(mlpPredict(m, [0.3, 0.3])).toBe(before);
  });
});
describe('field visualisations', () => {
  it('polyfit recovers an exact cubic', () => {
    const pts = [];
    for (let i = 0; i < 20; i++) {
      const x = -1 + i / 10;
      pts.push([x, 0.5 - x + 2 * x ** 3]);
    }
    const c = polyfit(pts, 3);
    expect(polyEval(c, 0.3)).toBeCloseTo(0.5 - 0.3 + 2 * 0.027, 6);
  });
  it('Sobel convolution of a vertical edge is strongest on the edge', () => {
    const img = Array.from(
      {
        length: 5,
      },
      () => [0, 0, 1, 1, 1],
    );
    const { out } = convolve(img, SOBEL_X);
    expect(out).toHaveLength(3);
    expect(out[1][0]).toBe(4);
    expect(out[1][2]).toBe(0);
  });
  it('diffusion schedule goes from clean (ᾱ=1) to pure noise (ᾱ=0)', () => {
    expect(alphaBar(0)).toBeCloseTo(1);
    expect(alphaBar(1)).toBeCloseTo(0);
  });
  it('Q-learning finds the goal and learns positive value at the start', () => {
    const q = new QLearner(rng(7));
    for (let i = 0; i < 40_000; i++) q.learn();
    expect(q.episodes).toBeGreaterThan(50);
    expect(q.value(0, 5)).toBeGreaterThan(0);
  });
  it('k-means converges with k = 3', () => {
    const km = new KMeans(3, rng(11));
    km.reset();
    for (let i = 0; i < 100 && !km.done; i++) km.step();
    expect(km.done).toBe(true);
    expect(new Set(km.pts.map((p) => p.k)).size).toBeLessThanOrEqual(3);
  });
});
