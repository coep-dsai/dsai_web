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
    <header className="header">
      <div className="wrap header__in">
        <Link to="/#top" onClick={() => setOpen(false)} aria-label="DSAI home" className="brand">
          <img src={clubLogo} alt="DSAI logo" width={48} height={48} />
          <span className="brand__div" aria-hidden="true" />
          <img
            src={collegeLogo}
            alt="COEP Technological University logo"
            width={48}
            height={48}
          />
        </Link>
        <nav
          aria-label="Main"
          className="nav"
          onKeyDown={closeOnEscape}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
          }}
        >
          <button
            type="button"
            className="nav__toggle"
            ref={toggle}
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="navlinks"
            onClick={() => setOpen(!open)}
          >
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24">
              <path stroke="currentColor" strokeWidth="2" d={open ? 'M4 4L20 20M4 20L20 4' : 'M2 5H22M2 12H22M2 19H22'} />
            </svg>
          </button>
          <div id="navlinks" className="navlinks">
            {links.map(([href, label]) => (
              <Link
                key={href}
                to={href}
                aria-current={href === '/' + page.path ? 'page' : undefined}
                onClick={() => setOpen(false)}
              >
                {label}
              </Link>
            ))}
          </div>
          <Link className="btn btn--sm" to="/#join" onClick={() => setOpen(false)}>
            Join DSAI
          </Link>
        </nav>
      </div>
    </header>
  );
}
