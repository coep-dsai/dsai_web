import { BLOGS } from './blogs';
import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { discoveryFiles } from './discovery';
import { pages } from './pages';

it.each(['https://example.org/', 'https://example.org/dsai_web/'])(
  'links the site index, catalog and published guide under %s',
  (base) => {
    const files = discoveryFiles(base);
    const index = files['llms.txt'];
    expect(index).toMatch(/^# .+/);
    for (const page of Object.values(pages)) {
      expect(index).toContain(`](${base}${page.path})`);
    }

    const catalog = JSON.parse(files['.well-known/ai-catalog.json']);
    expect(catalog.specVersion).toBe('1.0');
    expect(catalog.host.documentationUrl).toBe(base + 'llms.txt');
    expect(catalog.entries).not.toHaveLength(0);
    for (const entry of catalog.entries) {
      expect(entry.url.startsWith(base)).toBe(true);
      expect(existsSync('public/' + entry.url.slice(base.length))).toBe(true);
      expect(index).toContain(`](${entry.url})`);
    }
  },
);

it.each(['https://example.org/', 'https://example.org/dsai_web/'])(
  'advertises one sitemap URL per page and article under %s',
  (base) => {
    const files = discoveryFiles(base);
    expect(files['robots.txt']).toContain('Sitemap: ' + base + 'sitemap.xml');
    const locations = [...files['sitemap.xml'].matchAll(/<loc>(.*?)<\/loc>/g)];
    expect(locations.map((match) => match[1]).sort()).toEqual([
      ...Object.values(pages).map(({ path }) => base + path),
      ...BLOGS.map(({ slug }) => base + 'blogs/' + slug + '/'),
    ].sort());
  },
);
