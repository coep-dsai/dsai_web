# DSAI COEP

The Data Science & AI Club website for COEP Technological University, Pune. Built with Vite, React JSX, JavaScript and Tailwind CSS v4. All the models and Canvas 2D drawings run in the browser.

## Getting started

Use Node.js 24 and npm. In the project folder, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Changes to components, content and styles appear in the browser when you save.

## Editing the site

This is a single-page application. React Router renders the homepage, `/events/`, `/projects/`, `/team/` and `/blogs/` inside the same layout. Use `Link` from `react-router` for internal navigation. The router handles section links and restores scroll positions on Back and Forward.

| What to change | File |
| --- | --- |
| Routes and homepage section order | `src/App.jsx` |
| Header links and hero introduction | `src/components/Header.jsx`, `src/components/Hero.jsx` |
| Vision, mission, numbers, learning steps, FAQ and photo captions | `src/config/content.js` |
| Projects, their fields and other club repositories | `src/config/projects.js` |
| Event archive and homepage event count | `src/config/events.js` |
| Blog posts and illustrations | `src/config/blogs.js`, `src/components/BlogCover.jsx` |
| Social links, membership form and group invite | `src/config/links.js` |
| Layout and responsive styles | Tailwind utilities in each component's `className` |
| Shared colours, typography and breakpoints | `src/styles/tailwind.css` |
| Self-hosted font declarations | `src/styles/fonts.css` |
| Live demos and tab controls | `src/components/Fields.jsx`, `src/components/Playground.jsx`, `src/components/playground/` |
| Page titles and sharing metadata | `src/config/pages.js`, `index.html` |

To add an event, copy one entry in `src/config/events.js` and update its numeric `year`, `type`, `title` and `summary`. Include a `date` such as `9 Mar` when known. Years sort automatically, newest first. Events within a year follow file order. Share a year directly with a link like `/events/#year-2023`.

To add a blog post, copy an entry in `src/config/blogs.js` and set its title, author, publication date (`YYYY-MM-DD`) and full article URL. Reuse an existing cover or omit it for the default network illustration. Posts sort automatically, newest first. The initial six articles come from the [club archive](https://coepdsai.github.io/).

To add a project, copy an entry in `src/config/projects.js` and give it a unique `id`, which is also its link, for example `/projects/#exam-seat-finder`. Its `group` must appear in `GROUPS` and its `fields` in `DOMAINS`. Set `repo` to its repository name under [coep-dsai](https://github.com/coep-dsai); without one, the project links to the club's GitHub page. If the new project crowds the graph, change `SEED` in `src/components/projects/graph.js`.

Each section has a JSX component under `src/components/`.

The three hero phases live in `src/hero/`. The models and five field demos are in `src/ml/`. Use `useFrame(targetRef, draw)` from `src/hooks/useFrame.js` to run an animation near the viewport. Pass a ref to the canvas or its containing section. Use `sizeCanvas` from `src/lib/canvas.js` to skip individual offscreen canvases. The shared clock in `src/lib/loop.js` handles reduced motion.

## Assets

- `public/assets/logos/dsai-logo.jpeg` and `public/assets/logos/coep-logo.png` are the original logos. The header uses smaller `dsai-header.webp` and `coep-header.webp` versions in the same folder.
- `public/assets/photos/` holds five event photos. The base names are `inauguration-2018-talk`, `inauguration-2018-panel`, `python-series-2019`, `openvino-2019-session` and `openvino-2019-lab`. Each has `-640` and `-1200` versions in AVIF, WebP and JPEG. Add the base path, dimensions, description and caption to `PHOTOS` when adding a new set.
- `public/og-image.png`, `public/favicon.ico`, `public/favicon-32.png` and `public/apple-touch-icon.png` supply sharing and browser icons.
- `src/assets/fonts/` holds self-hosted Google Fonts files for Chakra Petch, IBM Plex Sans and IBM Plex Mono.

## Checks and publishing

GitHub Actions tests and builds pull requests targeting `main`. Pushes to `main` also deploy the production build to [GitHub Pages](https://coep-dsai.github.io/dsai_web/). The workflow sets `VITE_SITE_URL` to `https://dsaicoeptech.duckdns.org/` for the sitemap and canonical links in `.github/workflows/pages.yml`. The original static website is preserved on the `legacy` branch and at tag `v1.0.0`.

```sh
npm test
npm run build
npm run preview
```

Run Lighthouse on the URL printed by `npm run preview` to measure the production build. The development server includes debugging tools and unminified modules.

The build writes to `dist/`. Set `VITE_SITE_URL` to the published URL with its trailing slash for the canonical and sharing tags. Vite generates HTML for direct visits on GitHub Pages. The homepage includes the initial markup from `src/prerender.jsx`, which React hydrates in the browser. The other routes load their components on demand. Publish the entire `dist/` folder.

The build uses the same URL for `llms.txt` and `.well-known/ai-catalog.json`. Include the hidden `.well-known/` directory when publishing. Each page links to the project’s catalog. Lighthouse requests `/llms.txt` and `/robots.txt` at the domain root, even when the site lives under `/dsai_web/`. On a shared domain, the root site controls those two responses. Include the club links in the root index and keep any existing site-wide crawler rules.

Before publishing, fill in the membership form and community invite links, confirm eligible branches and years and the membership fee, and get project leads to approve their entries in `src/config/projects.js`. The photo captions are complete.
