
import { Link } from 'react-router';
import { ext, footerLinks } from '../config/links';

const groups = [
  {
    title: 'Club',
    items: [
      ['/#about', 'About'],
      ['/events/', 'Events'],
      ['/team/', 'Team'],
      ['/#join', 'Join DSAI'],
    ],
  },
  {
    title: 'Explore',
    items: [
      ['/#learn', 'Learn'],
      ['/#playground', 'Playground'],
      ['/projects/', 'Projects'],
      ['/blogs/', 'Blogs'],
    ],
  },
];

const footerLink =
  'inline-flex min-h-9 items-center gap-2 text-soft underline-offset-4 motion-safe:transition-colors motion-safe:duration-200 hover:text-white hover:underline phone:min-h-11';

export function Footer() {
  return (
    <footer className="border-t border-divider bg-ink text-white **:focus-visible:outline-white">
      <div className="relative mx-auto max-w-7xl px-6 text-[15px] phone:px-5">

        <div className="grid grid-cols-[2fr_3fr] gap-10 py-14 compact:grid-cols-1 compact:py-10 phone:gap-6 phone:pt-8 phone:pb-2">

          {/* Club identity */}
          <div>
            <Link
              to="/#top"
              aria-label="DSAI home"
              className="inline-block bg-[radial-gradient(circle,#fff_1.7px,transparent_2px)] bg-size-[5px_5px] bg-clip-text font-display text-[96px] leading-[0.9] font-bold tracking-tight text-transparent phone:text-[68px] phone:bg-size-[4px_4px] phone:bg-[radial-gradient(circle,#fff_1.2px,transparent_1.6px)] forced-colors:text-white"
            >
              DS·AI
            </Link>

            <p className="mt-4 text-lg font-medium phone:mt-2 phone:text-base">
              Data Science & AI Club
            </p>

            <p className="text-subtle phone:text-sm">
              COEP Technological University, Pune
            </p>
          </div>

          {/* Footer navigation */}
          <nav
            aria-label="Footer"
            className="grid grid-cols-3 gap-6 phone:grid-cols-2 phone:gap-y-4 phone:border-t phone:border-divider phone:pt-5"
          >
            {groups.map(({ title, items }) => (
              <div key={title}>
                <h2 className="mb-2 text-xl phone:mb-1 phone:text-lg">
                  {title}
                </h2>

                <ul>
                  {items.map(([href, label]) => (
                    <li key={href}>
                      <Link className={footerLink} to={href}>
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            {/* Social media links */}
            <div className="phone:col-span-2 phone:border-t phone:border-divider phone:pt-2">
              <h2 className="mb-2 text-xl phone:sr-only">
                Connect
              </h2>

              <ul className="phone:flex phone:flex-wrap phone:justify-between phone:gap-x-2 phone:text-sm">
                {footerLinks.map(({ href, label }) => (
                  <li key={href}>
                    <a
                      className={footerLink}
                      href={href}
                      {...ext(href)}
                      aria-label={`Visit DSAI on ${label} (opens in a new tab)`}
                    >
                      {label}

                      <svg
                        aria-hidden="true"
                        width="12"
                        height="12"
                        viewBox="0 0 12 12"
                        fill="none"
                        className="motion-safe:transition-transform motion-safe:duration-200 group-hover:translate-x-0.5"
                      >
                        <path
                          d="M2 10l8-8M2 2h8v8"
                          stroke="currentColor"
                          strokeWidth="1.4"
                        />
                      </svg>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>

        {/* Copyright / bottom section */}
        <div className="flex items-center justify-between gap-5 border-t border-divider py-4 text-sm text-subtle phone:justify-center phone:pb-[max(1rem,env(safe-area-inset-bottom))]">
          <p>Made by students, for students.</p>

          <Link
            to="/#top"
            className="group inline-flex min-h-11 shrink-0 items-center gap-2 font-medium text-white phone:absolute phone:top-10 phone:right-5 phone:text-[13px]"
            onClick={() => {
              document.getElementById('main')?.focus({
                preventScroll: true,
              });
            }}
          >
            Back to top

            <svg
              aria-hidden="true"
              className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-1"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
            >
              <path
                d="M8 15V2M2 8l6-6 6 6"
                stroke="currentColor"
                strokeWidth="1.6"
              />
            </svg>
          </Link>
        </div>
      </div>
    </footer>
  );
}
