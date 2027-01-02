import { pages, publishedPages } from './pages.js';

export function discoveryFiles(siteUrl) {
  const url = (path) => new URL(path, siteUrl).href;
  const guide = 'skills/dsai-coep/SKILL.md';
  const index = [
    '# DSAI COEP',
    '',
    '> ' + pages.home.description,
    '',
    '## Club pages',
    '',
    ...Object.values(pages).map(({ title, path, description }) =>
      `- [${title}](${url(path)})${path ? ' — ' + description : ''}`),
    '',
    '## Learning and navigation',
    '',
    `- [Five visual explanations of AI and data science](${url('#learn')})`,
    `- [Interactive machine learning playground](${url('#playground')})`,
    `- [Guide to finding club resources](${url(guide)})`,
    '',
  ].join('\n');

  const catalog = {
    specVersion: '1.0',
    host: { displayName: 'DSAI COEP', documentationUrl: url('llms.txt') },
    entries: [{
      identifier: 'urn:air:coep-dsai.github.io:dsai-coep:site-guide',
      displayName: 'DSAI COEP site guide',
      type: 'text/markdown; profile="urn:air:agent-skills"',
      url: url(guide),
      description: 'Find club events, team roles, projects, articles and interactive demos.',
      representativeQueries: [
        'Which workshops did DSAI COEP run in 2023?',
        'Where can I try the club’s shape classifier?',
      ],
    }],
  };

  return {
    'robots.txt': `User-agent: *\nAllow: /\n\nSitemap: ${url('sitemap.xml')}\n`,
    'sitemap.xml': [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...publishedPages.map(({ path }) =>
        `  <url><loc>${url(path).replaceAll('&', '&amp;')}</loc></url>`),
      '</urlset>',
      '',
    ].join('\n'),
    'llms.txt': index,
    '.well-known/ai-catalog.json': JSON.stringify(catalog, null, 2) + '\n',
  };
}
