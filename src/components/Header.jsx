import { useEffect, useRef, useState } from 'react';
import { Link, useHref } from 'react-router';

const links = [
  ['/#about', 'About'],
  ['/#learn', 'Learn'],
  ['/#playground', 'Playground'],
  ['/events/', 'Events'],
  ['/projects/', 'Projects'],
  ['/team/', 'Team'],
  ['/blogs/', 'Blogs'],
];

function useCurrentSection(home) {
  const [current, setCurrent] = useState(null);

  useEffect(() => {
    if (!home) return;
    const sections = links
      .filter(([href]) => href.startsWith('/#'))
      .map(([href]) => document.getElementById(href.slice(2)));

    function update() {
      const marker = window.innerHeight / 3;
      const active = sections.find((section) => {
        const { top, bottom } = section.getBoundingClientRect();
        return top <= marker && bottom > marker;
      });
      setCurrent(active ? '/#' + active.id : null);
    }

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [home]);

  return home ? current : null;
}

export function Header({ page }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  const clubLogo = useHref('/assets/logos/dsai-header.webp');
  const collegeLogo = useHref('/assets/logos/coep-header.webp');
  const section = useCurrentSection(!page.path);

  function closeOnEscape(event) {
    if (open && event.key === 'Escape') {
      setOpen(false);
      toggle.current.focus();
    }
  }

  return (
    <header className="sticky top-0 z-5 h-header border-b border-line bg-white">
      <nav
        aria-label="Main"
        className="mx-auto grid h-full max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-4 px-6 text-[15px] font-medium compact:grid-cols-[1fr_auto_auto] compact:gap-2 compact:pr-3 phone:pl-5 phone:pr-2"
        onKeyDown={closeOnEscape}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
        }}
      >
        <Link
          to="/#top"
          onClick={() => setOpen(false)}
          aria-label="DS·AI home"
          className="flex items-center gap-3 justify-self-start max-[1020px]:gap-2"
        >
          <img className="size-12 object-contain phone:hidden" src={clubLogo} loading="lazy" alt="DSAI logo" width={48} height={48} />
          <span className="font-display text-2xl font-bold tracking-tight phone:text-[26px]">
            DS·AI
          </span>
          <span className="h-8 w-px bg-line phone:mx-0.5" aria-hidden="true" />
          <img
            className="size-12 object-contain phone:size-10"
            src={collegeLogo}
            alt="COEP Technological University logo"
            width={48}
            height={48}
          />
        </Link>
        <button
          type="button"
          className="order-last hidden size-11 cursor-pointer place-items-center hover:bg-tint aria-expanded:bg-tint compact:grid"
          ref={toggle}
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="navlinks"
          onClick={(event) => {
            event.currentTarget.focus();
            setOpen(!open);
          }}
        >
          <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24">
            <path stroke="currentColor" strokeWidth="2" d={open ? 'M5 5L19 19M5 19L19 5' : 'M2 6H22M2 12H22M2 18H22'} />
          </svg>
        </button>
        {open && (
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-full hidden h-[calc(100dvh-var(--spacing-header))] touch-none bg-black/30 compact:block"
            onClick={() => setOpen(false)}
          />
        )}
        <div
          id="navlinks"
          className={`flex gap-[clamp(18px,2.25vw,32px)] compact:absolute compact:inset-x-0 compact:top-full
            compact:max-h-[calc(100dvh-var(--spacing-header))] compact:gap-0 compact:overflow-y-auto compact:overscroll-contain
            compact:divide-y compact:divide-line compact:border-y compact:border-line compact:bg-white compact:px-6
            compact:py-2 phone:px-5 ${open ? 'compact:grid' : 'compact:hidden'}`}
        >
          {links.map(([href, label]) => (
            <Link
              key={href}
              className="group relative flex h-18 items-center text-copy hover:text-ink aria-[current]:text-ink compact:h-13 compact:justify-between compact:font-display compact:text-lg compact:font-semibold"
              to={href}
              aria-current={href === '/' + page.path ? 'page' : href === section ? 'location' : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-0.5 scale-x-0 bg-ink group-hover:scale-x-100 group-aria-[current]:scale-x-100 motion-safe:transition-transform compact:hidden"
              />
              <svg
                aria-hidden="true"
                className="hidden text-muted group-aria-[current]:hidden compact:block"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
              >
                <path d="m6 3 5 5-5 5" stroke="currentColor" strokeWidth="1.5" />
              </svg>
              <span aria-hidden="true" className="hidden size-2 rounded-full bg-ink compact:group-aria-[current]:block" />
            </Link>
          ))}
        </div>
        <Link
          className="group inline-flex min-h-11 items-center gap-3 justify-self-end bg-ink px-5 font-semibold whitespace-nowrap text-white hover:bg-copy phone:gap-2 phone:px-3.5 phone:text-sm"
          to="/#join"
          onClick={() => setOpen(false)}
        >
          Join DSAI
          <svg
            aria-hidden="true"
            className="phone:size-3.5 max-[360px]:hidden motion-safe:transition-transform motion-safe:group-hover:translate-y-0.5"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
          >
            <path d="M3 3l10 10M3 13h10V3" stroke="currentColor" strokeWidth="1.7" />
          </svg>
        </Link>
      </nav>
    </header>
  );
}
