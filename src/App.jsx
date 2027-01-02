
import { useEffect, useRef } from 'react';
import {
  Link,
  Outlet,
  ScrollRestoration,
  useHref,
  useLocation,
  useMatches,
  useNavigationType,
} from 'react-router';

import { articlePages, pages } from './config/pages';

import { About } from './components/About';
import { Faq } from './components/Faq';
import { Fields } from './components/Fields';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Join } from './components/Join';
import { LearningPath } from './components/LearningPath';
import { Playground } from './components/Playground';
import { Stats } from './components/Stats';

function Home() {
  return (
    <>
      <Hero />
      <Stats />
      <About />
      <LearningPath />
      <Fields />
      <Playground />
      <Faq />
      <Join />
    </>
  );
}

// Keep scroll positions separate for direct visits to different routes.
function scrollKey({ key, pathname, search, hash }) {
  return key === 'default'
    ? pathname + search + hash
    : key;
}

export function App() {
  const main = useRef(null);

  const { handle, params } = useMatches().at(-1);
  const page = params.slug
    ? articlePages.find(({ slug }) => slug === params.slug) ?? handle
    : handle;

  const root = useHref('/');

  const { hash } = useLocation();

  const navigation = useNavigationType();

  const smoothScroll =
    navigation !== 'POP' && hash && hash !== '#main';

  useEffect(() => {
    const url = new URL(
      page.path,
      import.meta.env.VITE_SITE_URL ||
        window.location.origin + root
    ).href;

    document.title = page.title;

    document.querySelector('link[rel="canonical"]').href = url;

    document.querySelector('meta[property="og:url"]').content = url;

    for (const tag of document.querySelectorAll(
      'meta[property="og:title"], meta[name="twitter:title"]'
    )) {
      tag.content = page.title;
    }

    const descriptions =
      'meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]';

    for (const tag of document.querySelectorAll(descriptions)) {
      tag.content = page.description;
    }
  }, [page, root]);

  return (
    <>
      <Link
        className="absolute -top-15 left-2 z-10 bg-ink px-4 py-2.5 text-white underline focus:top-2"
        to="#main"
        onClick={() => main.current.focus({ preventScroll: true })}
      >
        Skip to content
      </Link>

      <Header page={page} />

      <main
        id="main"
        className="grow has-[#projects]:grid has-[#projects]:grid-cols-1"
        ref={main}
        tabIndex={-1}
        data-scroll={smoothScroll ? 'smooth' : undefined}
      >
        <Outlet />
      </main>

      <Footer />

      <ScrollRestoration getKey={scrollKey} />
    </>
  );
}

function LoadingPage() {
  const { handle, params } = useMatches().at(-1);
  const page = params.slug
    ? articlePages.find(({ slug }) => slug === params.slug) ?? handle
    : handle;

  return <Header page={page} />;
}

export const routes = [
  {
    path: '/',
    Component: App,
    HydrateFallback: LoadingPage,

    children: [
      {
        index: true,
        Component: Home,
        handle: pages.home,
      },

      {
        path: pages.events.path,
        handle: pages.events,
        lazy: async () => ({
          Component: (await import('./components/Events')).Events,
        }),
      },

      {
        path: pages.projects.path,
        handle: pages.projects,
        lazy: async () => ({
          Component: (await import('./components/Projects')).Projects,
        }),
      },

      {
        path: pages.team.path,
        handle: pages.team,
        lazy: async () => ({
          Component: (await import('./components/Team')).Team,
        }),
      },

      // Individual article pages.
      {
        path: 'blogs/:slug/',
        handle: pages.blogs,
        lazy: async () => ({
          Component: (await import('./components/BlogArticle')).BlogArticle,
        }),
      },

      // Blog listing page.
      {
        path: pages.blogs.path,
        handle: pages.blogs,
        lazy: async () => ({
          Component: (await import('./components/Blogs')).Blogs,
        }),
      },
    ],
  },
];
