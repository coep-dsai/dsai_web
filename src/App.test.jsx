import { existsSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { App } from './App';
import { PHOTOS } from './config/content';
import { buildPoints, clickInput, heroLayout, HERO_SEED, HERO_SIZES } from './hero/scene';
import { makeNet } from './ml/net';

it('keeps the landing page in the reference order with working section anchors', () => {
  const html = renderToStaticMarkup(<App />);
  expect(html.match(/<h1\b/g)).toHaveLength(1);
  const sections = ['top', 'about', 'learn', 'playground', 'projects', 'team', 'join'];
  const positions = sections.map((id) => html.indexOf('id="' + id + '"'));
  for (const id of sections) {
    expect(html).toContain('id="' + id + '"');
    expect(html).toContain('href="#' + id + '"');
  }
  expect(positions).toEqual([...positions].sort((a, b) => a - b));
  expect(html).toContain('Our Vision');
  expect(html).toContain('Our Mission');
  expect(html).toContain('remote sensing');
  expect(html.match(/<details\b/g)).toHaveLength(4);
  expect(html.match(/role="tabpanel"/g)).toHaveLength(2);
});

it('has alt text, captions and all six renditions of each event photo', () => {
  for (const photo of PHOTOS) {
    expect(photo.alt).toBeTruthy();
    expect(photo.caption).toBeTruthy();
    for (const size of [640, 1200]) {
      for (const format of ['avif', 'webp', 'jpg']) {
        const file = 'public' + photo.src + '-' + size + '.' + format;
        expect(existsSync(file), file).toBe(true);
      }
    }
  }
});

it('maps the 440 particles to the phone network and responds to input changes', () => {
  expect(buildPoints()).toHaveLength(440);
  const net = makeNet(HERO_SIZES, HERO_SEED);
  const { pos } = heroLayout(net, 375, 760);
  expect(pos.map((layer) => layer.length)).toEqual([5, 8, 8, 6, 3]);
  expect(pos[0][0][0]).toBe(62);
  expect(pos[4][0][0]).toBe(375 - 128);
  const before = net.acts[4];
  expect(clickInput(net, ...pos[0][2], 375, 760)).toBe(true);
  expect(net.acts[4]).not.toEqual(before);
  expect(clickInput(net, 0, 0, 375, 760)).toBe(false);
});
