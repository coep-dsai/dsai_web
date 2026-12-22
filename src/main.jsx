import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { routes } from './App';

// The entry module lives in src/ locally and assets/ in the build.
// Its parent directory is the site root, including on GitHub Pages.
const basename = new URL(/* @vite-ignore */ '../', import.meta.url).pathname;

// Resolve relative asset links once, before navigation changes the document URL.
for (const link of document.querySelectorAll('head link[href^="."]')) {
  link.setAttribute('href', link.href);
}

const router = createBrowserRouter(routes, { basename });

const root = document.getElementById('root');
const app = (
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);

if (root.firstElementChild && location.pathname === basename) {
  // Match the router's absolute paths before hydrating the portable homepage.
  for (const attr of ['href', 'src']) {
    for (const element of root.querySelectorAll(`[${attr}^="./"]`)) {
      element.setAttribute(attr, basename + element.getAttribute(attr).slice(2));
    }
  }
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}
