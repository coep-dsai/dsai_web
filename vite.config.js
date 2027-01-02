import tailwindcss from '@tailwindcss/vite';
import { defineConfig, runnerImport } from 'vite';
import react from '@vitejs/plugin-react';
import { discoveryFiles } from './src/config/discovery.js';
import { pages, publishedPages } from './src/config/pages.js';

function pageHtml(template, page, content = '') {
  const escape = (value) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
  return template
    .replaceAll('__PAGE_TITLE__', escape(page.title))
    .replaceAll('__PAGE_DESCRIPTION__', escape(page.description))
    .replaceAll('__PAGE_PATH__', page.path)
    .replace('<!--home-->', () => content);
}

// Serve the same discovery documents in development and in the static build.
function discovery() {
  let files;
  return {
    name: 'site-discovery',
    configResolved(config) {
      config.env.VITE_SITE_URL ||= 'https://dsaicoeptech.duckdns.org/';
      files = discoveryFiles(config.env.VITE_SITE_URL);
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = req.url.split('?')[0].slice(1);
        if (!Object.hasOwn(files, path)) return next();
        const types = { json: 'application/json', xml: 'application/xml' };
        const type = types[path.split('.').pop()] || 'text/plain';
        res.setHeader('Content-Type', type + '; charset=utf-8');
        res.end(files[path]);
      });
    },
    generateBundle() {
      for (const [fileName, source] of Object.entries(files)) {
        this.emitFile({ type: 'asset', fileName, source });
      }
    },
  };
}

// GitHub Pages has no SPA rewrite rule. Give direct requests to each route
// the same entry module, with the correct metadata and relative asset URLs.
const staticRoutes = {
  name: 'static-routes',
  enforce: 'post',
  async transformIndexHtml(html, context) {
    if (!context.server) return;
    const path = new URL(context.originalUrl || context.path, 'http://localhost').pathname;
    if (path !== '/') return pageHtml(html, pages.home);
    const { renderHome } = await context.server.ssrLoadModule('/src/prerender.jsx');
    return pageHtml(html, pages.home, renderHome());
  },
  async generateBundle(_, bundle) {
    const index = bundle['index.html'];
    const template = index.source;
    const { module } = await runnerImport('./src/prerender.jsx', { configFile: false });
    index.source = pageHtml(template, pages.home, module.renderHome());
    for (const page of publishedPages) {
      if (!page.path) continue;
      const relativeRoot = '../'.repeat(page.path.split('/').length - 1);
      this.emitFile({
        type: 'asset',
        fileName: page.path + 'index.html',
        source: pageHtml(template.replaceAll('"./', '"' + relativeRoot), page),
      });
    }
  },
};

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), discovery(), staticRoutes],
  test: {
    environment: 'node',
    include: ['src/**/*.test.{js,jsx}'],
  },
});
