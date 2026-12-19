import { useEffect, useRef } from 'react';
import { Link, Outlet, ScrollRestoration, useHref, useLocation, useMatches, useNavigationType } from 'react-router';
import { pages } from './config/pages';
import { About } from './components/About';
import { Blogs } from './components/Blogs';
import { Events } from './components/Events';
import { Faq } from './components/Faq';
import { Fields } from './components/Fields';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Join } from './components/Join';
import { LearningPath } from './components/LearningPath';
import { Playground } from './components/Playground';
import { Projects } from './components/Projects';
import { Stats } from './components/Stats';
import { Team } from './components/Team';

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

// Direct visits share the router's "default" key. Keep their scroll positions
// separate so a previous visit to home cannot override a link to an event year.
function scrollKey({ key, pathname, search, hash }) {
  return key === 'default' ? pathname + search + hash : key;
}

export function App() {
  const main = useRef(null);
  const page = useMatches().at(-1).handle;
  const root = useHref('/');
  const { hash } = useLocation();
  const navigation = useNavigationType();
  // Let ScrollRestoration jump immediately on direct visits and Back/Forward.
  const smoothScroll = navigation !== 'POP' && hash && hash !== '#main';

  useEffect(() => {
    const url = new URL(page.path, import.meta.env.VITE_SITE_URL || window.location.origin + root).href;
    document.title = page.title;
    document.querySelector('link[rel="canonical"]').href = url;
    document.querySelector('meta[property="og:url"]').content = url;
    for (const tag of document.querySelectorAll('meta[property="og:title"], meta[name="twitter:title"]')) {
      tag.content = page.title;
    }
    const descriptions = 'meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]';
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

export const routes = [
  {
    path: '/',
    Component: App,
    children: [
      { index: true, Component: Home, handle: pages.home },
      { path: pages.events.path, Component: Events, handle: pages.events },
      { path: pages.projects.path, Component: Projects, handle: pages.projects },
      { path: pages.team.path, Component: Team, handle: pages.team },
      { path: pages.blogs.path, Component: Blogs, handle: pages.blogs },
    ],
  },
];
