import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { pages } from './src/config/pages.js';

function pageHtml(template, page) {
  const escape = (value) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
  return template
    .replaceAll('__PAGE_TITLE__', escape(page.title))
    .replaceAll('__PAGE_DESCRIPTION__', escape(page.description))
    .replaceAll('__PAGE_PATH__', page.path);
}

// GitHub Pages has no SPA rewrite rule. Give direct requests to each route
// the same entry module, with the correct metadata and relative asset URLs.
const staticRoutes = {
  name: 'static-routes',
  enforce: 'post',
  transformIndexHtml(html, context) {
    if (context.server) return pageHtml(html, pages.home);
  },
  generateBundle(_, bundle) {
    const index = bundle['index.html'];
    const template = index.source;
    index.source = pageHtml(template, pages.home);
    for (const page of Object.values(pages)) {
      if (!page.path) continue;
      this.emitFile({
        type: 'asset',
        fileName: page.path + 'index.html',
        source: pageHtml(template.replaceAll('"./', '"../'), page),
      });
    }
  },
};

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), staticRoutes],
  test: {
    environment: 'node',
    include: ['src/**/*.test.{js,jsx}'],
  },
});
