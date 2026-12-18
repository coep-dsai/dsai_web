import { asset } from '../config/links';

const NAV = [
  ['#about', 'About'],
  ['#learn', "What you'll learn"],
  ['#playground', 'Try it'],
  ['#projects', 'Projects'],
  ['#team', 'Team'],
];

export function Header() {
  return (
    <header className="header">
      <div className="wrap header__in">
        <a href="#top" aria-label="DSAI home" className="brand">
          <img src={asset('/assets/logos/dsai-logo.jpeg')} alt="DSAI logo" width={48} height={48} />
          <span className="brand__div" aria-hidden="true" />
          <img
            src={asset('/assets/logos/coep-logo.png')}
            alt="COEP Technological University logo"
            width={48}
            height={48}
          />
        </a>
        <nav aria-label="Main" className="nav">
          <div className="navlinks">
            {NAV.map(([href, label]) => (
              <a key={href} href={href}>
                {label}
              </a>
            ))}
          </div>
          <a className="btn btn--sm" href="#join">
            Join DSAI
          </a>
        </nav>
      </div>
    </header>
  );
}
