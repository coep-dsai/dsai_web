import { renderToString } from 'react-dom/server';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from './App';

export function renderHome() {
  const router = createMemoryRouter(routes);
  const html = renderToString(<RouterProvider router={router} />);
  router.dispose();
  // The deployment directory is unknown until the browser loads the page.
  return html.replaceAll('href="/', 'href="./').replaceAll('src="/', 'src="./');
}
