import { useRef, useState } from 'react';
import { Link, useHref } from 'react-router';

const links = [
  ['/#about', 'About'],
  ['/#learn', "What you'll learn"],
  ['/#playground', 'Try it'],
  ['/events/', 'Events'],
  ['/projects/', 'Projects'],
  ['/team/', 'Team'],
  ['/blogs/', 'Blogs'],
];

export function Header({ page }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  const clubLogo = useHref('/assets/logos/dsai-logo.jpeg');
  const collegeLogo = useHref('/assets/logos/coep-logo.png');

  function closeOnEscape(event) {
    if (open && event.key === 'Escape') {
      setOpen(false);
      toggle.current.focus();
    }
  }

  return (
    <header className="sticky top-0 z-5 border-b border-line bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-3 max-[371px]:gap-2 max-[371px]:px-3">
        <Link
          to="/#top"
          onClick={() => setOpen(false)}
          aria-label="DSAI home"
          className="flex shrink-0 items-center gap-3 max-[371px]:gap-1.5"
        >
          <img className="size-12 object-contain" src={clubLogo} alt="DSAI logo" width={48} height={48} />
          <span className="h-8 w-px bg-line" aria-hidden="true" />
          <img
            className="size-12 object-contain"
            src={collegeLogo}
            alt="COEP Technological University logo"
            width={48}
            height={48}
          />
        </Link>
        <nav
          aria-label="Main"
          className="flex items-center gap-6 text-[15px] compact:gap-2.5"
          onKeyDown={closeOnEscape}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
          }}
        >
          <button
            type="button"
            className="hidden size-11 cursor-pointer place-items-center border border-ink bg-white compact:grid"
            ref={toggle}
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="navlinks"
            onClick={() => setOpen(!open)}
          >
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24">
              <path
                stroke="currentColor"
                strokeWidth="2"
                d={open ? 'M4 4L20 20M4 20L20 4' : 'M2 5H22M2 12H22M2 19H22'}
              />
            </svg>
          </button>
          <div
            id="navlinks"
            className={`flex gap-5.5 compact:absolute compact:inset-x-0 compact:top-full compact:max-h-[calc(100dvh-var(--spacing-header))] compact:gap-0 compact:overflow-auto compact:border-y compact:border-line compact:bg-white compact:px-6 compact:pt-2 compact:pb-4 ${open ? 'compact:grid' : 'compact:hidden'}`}
          >
            {links.map(([href, label]) => (
              <Link
                key={href}
                className="inline-flex min-h-11 items-center text-copy hover:text-ink hover:underline aria-[current=page]:text-ink aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-6"
                to={href}
                aria-current={href === '/' + page.path ? 'page' : undefined}
                onClick={() => setOpen(false)}
              >
                {label}
              </Link>
            ))}
          </div>
          <Link
            className="inline-flex min-h-11 items-center bg-ink px-5 font-semibold whitespace-nowrap text-white hover:bg-copy max-[371px]:px-3"
            to="/#join"
            onClick={() => setOpen(false)}
          >
            Join DSAI
          </Link>
        </nav>
      </div>
    </header>
  );
}
