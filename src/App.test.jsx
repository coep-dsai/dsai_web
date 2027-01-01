import { existsSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from './App';
import { BLOGS } from './config/blogs';
import { PHOTOS, STATS } from './config/content';
import { DOMAINS, GROUPS, OTHER_REPOS, PROJECTS } from './config/projects';
import { EVENTS } from './config/events';
import { TEAM } from './config/team';
import { buildPoints, clickInput, heroLayout, HERO_SEED, HERO_SIZES, outputPercentages } from './hero/scene';
import { makeNet } from './ml/net';
import { renderHome } from './prerender';

async function renderRoute(url, basename = '/') {
  const router = createMemoryRouter(routes, {
    initialEntries: [url],
    basename,
  });

  if (!router.state.initialized) {
    await new Promise((resolve) => {
      const unsubscribe = router.subscribe((state) => {
        if (state.initialized) {
          unsubscribe();
          resolve();
        }
      });
    });
  }

  return renderToStaticMarkup(
    <RouterProvider router={router} />
  );
}

it('ships the homepage heading and portable links before JavaScript runs', () => {
  const html = renderHome();

  expect(html.match(/<h1\b/g)).toHaveLength(1);
  expect(html).toContain('href="./#learn"');
  expect(html).toContain('href="./events/"');

  for (const logo of ['coep-header.webp', 'dsai-header.webp']) {
    const path = '/assets/logos/' + logo;

    expect(html).toContain(`src=".${path}"`);
    expect(existsSync('public' + path)).toBe(true);
  }
});

it('keeps the landing page in the reference order with working section anchors', async () => {
  const html = await renderRoute('/');

  expect(html.match(/<h1\b/g)).toHaveLength(1);

  const sections = ['top', 'about', 'learn', 'playground', 'join'];
  const positions = sections.map((id) =>
    html.indexOf('id="' + id + '"')
  );

  for (const id of sections) {
    expect(html).toContain('id="' + id + '"');
    expect(html).toContain('href="/#' + id + '"');
  }

  expect(positions).toEqual(
    [...positions].sort((a, b) => a - b)
  );

  expect(html).toContain('Our Vision');
  expect(html).toContain('Our Mission');
  expect(html).toContain('remote sensing');

  for (const page of ['events', 'projects', 'team', 'blogs']) {
    expect(html).toContain('href="/' + page + '/"');
    expect(html).not.toContain('id="' + page + '"');
  }

  expect(html.match(/<details\b/g)).toHaveLength(5);
  expect(html.match(/role="tabpanel"/g)).toHaveLength(2);
});

it.each([
  ['blogs', 'events', 'Club blogs.'],
  ['events', 'projects', 'Club events.'],
  ['projects', 'team', 'What members are building.'],
  ['team', 'projects', `${TEAM.length} people built this club.`],
])('renders a standalone %s page with links back to home', async (page, other, heading) => {
  const html = await renderRoute('/' + page + '/');
  expect(html.match(/<h1\b/g)).toHaveLength(1);
  expect(html).toContain(heading);
  expect(html).toContain('id="' + page + '"');
  expect(html).not.toContain('id="' + other + '"');
  expect(html).not.toContain('id="top"');
  expect(html).toContain('href="/' + other + '/"');
  expect(html).toContain('href="/#about"');
  expect(html).toContain('href="/#join"');
  expect(html).toContain('aria-current="page"');
  expect(html).toContain('src="/assets/logos/dsai-header.webp"');
});

it('gives every project a complete brief that the list, graph and links can reach', async () => {
  const html = await renderRoute('/projects/');
  const fields = DOMAINS.map(([id]) => id);
  expect(new Set(PROJECTS.map(({ id }) => id)).size).toBe(PROJECTS.length);
  expect(html.match(/<details\b/g)).toHaveLength(PROJECTS.length);
  expect(html.match(/aria-pressed=/g)).toHaveLength(PROJECTS.length);
  for (const project of PROJECTS) {
    expect(html).toContain(`<details id="${project.id}"`);
    expect(GROUPS).toContain(project.group);
    expect(project.fields.length).toBeGreaterThan(0);
    expect(project.fields.every((field) => fields.includes(field))).toBe(true);
    expect(project.summary && project.problem && project.stack).toBeTruthy();
  }
  for (const { repo = '' } of [...PROJECTS, ...OTHER_REPOS]) {
    expect(html).toContain(`href="https://github.com/coep-dsai/${repo}"`);
  }
});

it('resolves direct links, anchors and assets under the GitHub Pages base path', async () => {
  const html = await renderRoute(
    '/dsai_web/team',
    '/dsai_web/'
  );

  expect(html).toContain('id="team"');
  expect(html).toContain('href="/dsai_web/events/"');
  expect(html).toContain('href="/dsai_web/#about"');
  expect(html).toContain(
    'src="/dsai_web/assets/logos/dsai-header.webp"'
  );
  expect(html).toContain(
    '/dsai_web/assets/photos/inauguration-2018-talk-640.jpg'
  );
});

it('lists posts newest first and links the header and footer to the blog archive', async () => {
  const html = await renderRoute(
    '/dsai_web/blogs/',
    '/dsai_web/'
  );

  expect(
    html.match(/href="\/dsai_web\/blogs\/"/g)
  ).toHaveLength(2);

  const archive = html
    .split('id="blogs"')[1]
    .split('</section>')[0];

  expect(archive.match(/<li\b/g)).toHaveLength(BLOGS.length);

  const dates = [
    ...archive.matchAll(
      /<time\b[^>]*\bdateTime="([^"]+)"/gi
    ),
  ].map((match) => match[1]);

  expect(dates).toEqual(
    BLOGS.map((post) => post.date).sort().reverse()
  );

  for (const post of BLOGS) {
    expect(html).toContain(post.author);
    expect(html).toContain(
      `href="/dsai_web/blogs/${post.slug}/"`
    );
  }
});

it('groups all events by descending calendar year with a working link to each year', async () => {
  const html = await renderRoute('/events/');

  const years = [
    ...html.matchAll(/id="year-(\d{4})"/g),
  ].map((match) => Number(match[1]));

  const expected = [
    ...new Set(EVENTS.map((event) => event.year)),
  ].sort((a, b) => b - a);

  expect(years).toEqual(expected);
  expect(years).toContain(2018);
  expect(years).toContain(2024);

  for (const year of years) {
    expect(html).toContain(
      'href="/events/#year-' + year + '"'
    );

    const section = html
      .split('id="year-' + year + '"')[1]
      .split('</section>')[0];

    const entries = EVENTS.filter(
      (event) => event.year === year
    );

    expect(section.match(/<h3\b/g)).toHaveLength(
      entries.length
    );

    if (year === 2024) {
      expect(section).toContain('Large Language Models');
    }
  }

  expect(STATS[0].n).toBe(String(EVENTS.length));
});

it('has alt text, captions and all six renditions of each event photo', () => {
  for (const photo of PHOTOS) {
    expect(photo.alt).toBeTruthy();
    expect(photo.caption).toBeTruthy();

    for (const size of [640, 1200]) {
      for (const format of ['avif', 'webp', 'jpg']) {
        const file =
          'public' + photo.src + '-' + size + '.' + format;

        expect(existsSync(file), file).toBe(true);
      }
    }
  }
});

it('maps the 440 particles to the phone network and responds to input changes', () => {
  expect(buildPoints()).toHaveLength(440);

  const net = makeNet(HERO_SIZES, HERO_SEED);
  const { pos } = heroLayout(net, 375, 760);

  expect(pos.map((layer) => layer.length)).toEqual([
    5, 8, 8, 6, 3,
  ]);

  expect(pos[0][2][0]).toBe(375 / 2);
  expect(pos[4][1][0]).toBe(375 / 2);
  expect(pos[0][2][1]).toBeLessThan(pos[4][1][1]);

  const before = net.acts[4];

  expect(
    clickInput(net, ...pos[0][2], 375, 760)
  ).toBe(true);

  expect(net.acts[4]).not.toEqual(before);

  expect(
    clickInput(net, 0, 0, 375, 760)
  ).toBe(false);
});

it.each([
  [320, 480],
  [360, 750],
  [430, 760],
  [600, 600],
])(
  'spaces the input targets and accepts taps on their values at %i × %i',
  (w, h) => {
    const net = makeNet(HERO_SIZES, HERO_SEED);
    const { pos } = heroLayout(net, w, h);

    pos[0].forEach(([x, y], i) => {
      if (i) {
        expect(
          x - pos[0][i - 1][0]
        ).toBeGreaterThanOrEqual(48);
      }

      const before = net.acts[0];

      expect(
        clickInput(net, x, y - 30, w, h)
      ).toBe(true);

      const changed = net.acts[0].map(
        (v, j) => v !== before[j]
      );

      expect(changed).toEqual(
        before.map((_, j) => j === i)
      );
    });

    expect(
      clickInput(net, ...pos[1][0], w, h)
    ).toBe(false);
  }
);

it('keeps wider networks flowing left to right', () => {
  const net = makeNet(HERO_SIZES, HERO_SEED);
  const { pos } = heroLayout(net, 1024, 700);

  expect(pos[0][2][0]).toBeLessThan(pos[4][1][0]);
  expect(pos[0][2][1]).toBe(pos[4][1][1]);

  expect(
    clickInput(net, ...pos[0][2], 1024, 700)
  ).toBe(true);
});

it('displays rounded probabilities that add up to 100%', () => {
  expect(
    outputPercentages([0.593, 0.283, 0.124])
  ).toEqual([59, 28, 13]);

  expect(
    outputPercentages([0.586, 0.287, 0.127])
  ).toEqual([58, 29, 13]);

  expect(
    outputPercentages([1, 0, 0])
  ).toEqual([100, 0, 0]);
});