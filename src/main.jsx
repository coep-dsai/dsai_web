import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { routes } from './App';
import './styles/tailwind.css';

// The entry module lives in src/ locally and assets/ in the build.
// Its parent directory is the site root, including on GitHub Pages.
const basename = new URL(/* @vite-ignore */ '../', import.meta.url).pathname;

// Resolve relative asset links once, before navigation changes the document URL.
for (const link of document.querySelectorAll('head link[href^="."]')) {
  link.setAttribute('href', link.href);
}

const router = createBrowserRouter(routes, { basename });

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
