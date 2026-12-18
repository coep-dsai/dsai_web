import { Link, useHref } from 'react-router';
import { ext, footerLinks } from '../config/links';

export function Footer() {
  const logo = useHref('/assets/logos/dsai-logo.jpeg');
  return (
    <footer className="dk footer">
      <div className="wrap footer__in">
        <span className="footer__brand">
          <img src={logo} alt="DSAI logo" width={36} height={36} loading="lazy" />
          DSAI, COEP Technological University, Pune. Made by students, for students.
        </span>
        <div className="footer__links">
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
