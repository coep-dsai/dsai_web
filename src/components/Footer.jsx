import { Link, useHref } from 'react-router';
import { ext, footerLinks } from '../config/links';

export function Footer() {
  const logo = useHref('/assets/logos/dsai-logo.jpeg');
  return (
    <footer className="border-t border-divider bg-ink text-white **:focus-visible:outline-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5 text-[15px] text-subtle phone:py-6.5">
        <span className="flex items-center gap-3">
          <img className="size-9 object-contain" src={logo} alt="DSAI logo" width={36} height={36} loading="lazy" />
          DSAI, COEP Technological University, Pune. Made by students, for students.
        </span>
        <div className="flex flex-wrap gap-5 *:text-white *:-my-2.5 *:inline-flex *:min-h-11 *:items-center *:underline">
          <Link to="/blogs/">Blogs</Link>
          {footerLinks.map((l) => (
            <a key={l.label} href={l.href} {...ext(l.href)}>
              {l.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
