import { existsSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from './App';
import { BLOGS } from './config/blogs';
import { PHOTOS, STATS } from './config/content';
import { EVENTS } from './config/events';
import { buildPoints, clickInput, heroLayout, HERO_SEED, HERO_SIZES } from './hero/scene';
import { makeNet } from './ml/net';

function renderRoute(url, basename = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [url], basename });
  return renderToStaticMarkup(<RouterProvider router={router} />);
}

it('keeps the landing page in the reference order with working section anchors', () => {
  const html = renderRoute('/');
  expect(html.match(/<h1\b/g)).toHaveLength(1);
  const sections = ['top', 'about', 'learn', 'playground', 'join'];
  const positions = sections.map((id) => html.indexOf('id="' + id + '"'));
  for (const id of sections) {
    expect(html).toContain('id="' + id + '"');
    expect(html).toContain('href="/#' + id + '"');
  }
  expect(positions).toEqual([...positions].sort((a, b) => a - b));
  expect(html).toContain('Our Vision');
  expect(html).toContain('Our Mission');
  expect(html).toContain('remote sensing');
  for (const page of ['events', 'projects', 'team', 'blogs']) {
    expect(html).toContain('href="/' + page + '/"');
    expect(html).not.toContain('id="' + page + '"');
  }
  expect(html.match(/<details\b/g)).toHaveLength(4);
  expect(html.match(/role="tabpanel"/g)).toHaveLength(2);
});

it.each([
  ['blogs', 'events', 'Club blogs.'],
  ['events', 'projects', 'Club events.'],
  ['projects', 'team', 'What members are building.'],
  ['team', 'projects', '66 people built this club.'],
])('renders a standalone %s page with links back to home', (page, other, heading) => {
  const html = renderRoute('/' + page + '/');
  expect(html.match(/<h1\b/g)).toHaveLength(1);
  expect(html).toContain(heading);
  expect(html).toContain('id="' + page + '"');
  expect(html).not.toContain('id="' + other + '"');
  expect(html).not.toContain('id="top"');
  expect(html).toContain('href="/' + other + '/"');
  expect(html).toContain('href="/#about"');
  expect(html).toContain('href="/#join"');
  expect(html).toContain('aria-current="page"');
  expect(html).toContain('src="/assets/logos/dsai-logo.jpeg"');
});

it('resolves direct links, anchors and assets under the GitHub Pages base path', () => {
  const html = renderRoute('/dsai_web/team', '/dsai_web/');
  expect(html).toContain('id="team"');
  expect(html).toContain('href="/dsai_web/events/"');
  expect(html).toContain('href="/dsai_web/#about"');
  expect(html).toContain('src="/dsai_web/assets/logos/dsai-logo.jpeg"');
  expect(html).toContain('/dsai_web/assets/photos/inauguration-2018-talk-640.jpg');
});

it('lists posts newest first and links the header and footer to the blog archive', () => {
  const html = renderRoute('/dsai_web/blogs/', '/dsai_web/');
  expect(html.match(/href="\/dsai_web\/blogs\/"/g)).toHaveLength(2);
  const archive = html.split('id="blogs"')[1].split('</section>')[0];
  expect(archive.match(/<li\b/g)).toHaveLength(BLOGS.length);
  const dates = [...archive.matchAll(/<time\b[^>]*\bdateTime="([^"]+)"/gi)].map((match) => match[1]);
  expect(dates).toEqual(BLOGS.map((post) => post.date).sort().reverse());
  for (const post of BLOGS) {
    expect(html).toContain(post.author);
    expect(html).toContain('href="' + post.url + '" target="_blank" rel="noopener noreferrer"');
  }
});

it('groups all events by descending calendar year with a working link to each year', () => {
  const html = renderRoute('/events/');
  const years = [...html.matchAll(/id="year-(\d{4})"/g)].map((match) => Number(match[1]));
  const expected = [...new Set(EVENTS.map((event) => event.year))].sort((a, b) => b - a);
  expect(years).toEqual(expected);
  expect(years).toContain(2018);
  expect(years).toContain(2024);
  for (const year of years) {
    expect(html).toContain('href="/events/#year-' + year + '"');
    const section = html.split('id="year-' + year + '"')[1].split('</section>')[0];
    const entries = EVENTS.filter((event) => event.year === year);
    expect(section.match(/<h3\b/g)).toHaveLength(entries.length);
    if (year === 2024) expect(section).toContain('Large Language Models');
  }
  expect(STATS[0].n).toBe(String(EVENTS.length));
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
