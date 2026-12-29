import { useEffect, useState } from 'react';
import { Link, useHref, useLocation } from 'react-router';
import { PHOTOS } from '../config/content';
import { TEAM } from '../config/team';
import { TeamMap } from './TeamMap';

const years = [...new Set(TEAM.flatMap(({ roles }) => Object.values(roles).flat()))].sort((a, b) => b - a);

function term(year) {
  return year === 2024 ? '2024' : year + '–' + String(year + 1).slice(-2);
}

function terms(list) {
  if (list.length > 1 && list.at(-1) - list[0] === list.length - 1) {
    return list[0] + '–' + String(list.at(-1) + 1).slice(-2);
  }
  return list.map(term).join(', ');
}

function MemberCard({ member, selected, root }) {
  const { id, name, photo, roles, academicYear, github } = member;
  const initials = name.split(' ').map((word) => word[0]);
  return (
    <li>
      <article
        id={'member-' + id}
        tabIndex={-1}
        aria-labelledby={'name-' + id}
        className={`group h-full scroll-mt-6 focus:outline-none ${selected ? 'bg-ink text-white ring-4 ring-ink' : ''}`}
      >
        <div className="aspect-square overflow-hidden bg-tint text-ink">
          {photo ? (
            <img
              className="size-full object-cover object-[50%_35%]"
              src={root + photo}
              loading="lazy"
              decoding="async"
              alt=""
            />
          ) : (
            <div aria-hidden="true" className="grid size-full place-items-center font-display text-[clamp(42px,6vw,76px)] font-bold text-muted">
              {initials[0]}{initials.at(-1)}
            </div>
          )}
        </div>
        <div className={`pt-3 pb-2 ${selected ? 'px-2' : ''}`}>
          <h3 id={'name-' + id} className="text-xl leading-tight wrap-anywhere phone:text-[17px]">{name}</h3>
          {Object.entries(roles).map(([role, dates]) => (
            <p key={role} className={`mt-1 text-[15px] leading-snug phone:text-sm ${selected ? 'text-soft' : 'text-copy'}`}>
              {role}
              <span className="mt-0.5 block text-sm">{terms(dates)}</span>
            </p>
          ))}
          {academicYear && (
            <div className={`mt-2 text-sm leading-snug ${selected ? 'text-soft' : 'text-muted'}`}>
              <p>Year: {academicYear}</p>
              {github && /^https?:\/\//.test(github) && (
                <a className="underline" href={github} target="_blank" rel="noreferrer">GitHub</a>
              )}
              {github && !/^https?:\/\//.test(github) && <p>GitHub: {github}</p>}
            </div>
          )}
          {selected && (
            <Link
              className="mt-2 inline-flex min-h-11 w-full items-center gap-2 border-t border-edge text-sm font-medium hover:underline focus-visible:outline-white"
              to="#team"
            >
              <span aria-hidden="true">↑</span> Team map
            </Link>
          )}
        </div>
      </article>
    </li>
  );
}

function Directory({ root, selected }) {
  const [query, setQuery] = useState('');
  const [year, setYear] = useState('');
  const search = query.toLowerCase().trim();
  const members = TEAM.filter(({ name, roles, academicYear, github }) =>
    Object.entries(roles).some(([role, dates]) =>
      (!year || dates.includes(Number(year))) && (name + ' ' + role + ' ' + (academicYear || '') + ' ' + (github || '')).toLowerCase().includes(search),
    ),
  ).sort((a, b) => {
    const is2026 = (m) => Object.values(m.roles).some((dates) => dates.includes(2026));
    const headRoles = new Set([
      'Core Team (Heads)', 'Ex-Core (Previous Heads)',
      'Accounts Head', 'Finance Head', 'Outreach Head', 'Research Head',
      'Technical Head', 'Club Secretary',
    ]);
    const head = (m) => Object.keys(m.roles).some((role) => headRoles.has(role));
    const rank = (m) => {
      if (m.name === 'Om Kulkarni') return 0;
      if (head(m)) return 1;
      if (m.name === 'Dr. Y. V. Haribhakta') return 2;
      if (m.name === 'Trishna Ugale') return 2;
      if (!is2026(m)) return 8;
      if (m.academicYear === 'BTech') return 3;
      if (m.academicYear === 'TY') return 4;
      if (m.academicYear === 'FYMTech' || m.academicYear === 'SYMTech') return 5;
      if (m.academicYear === 'SY') return 6;
      if (m.academicYear === 'FY') return 7;
      return 7;
    };
    return rank(a) - rank(b);
  });

  return (
    <section id="directory" tabIndex={-1} aria-labelledby="directory-h" className="scroll-mt-6 border-t-2 border-ink pt-6 focus:outline-none">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <h2 id="directory-h" className="text-[clamp(28px,3vw,38px)] leading-tight">
          Team directory <span aria-live="polite" className="text-lg font-medium text-muted">({members.length})</span>
        </h2>
        <div className="flex gap-3 text-[15px] phone:w-full phone:gap-2">
          <label className="flex min-w-0 grow items-center gap-2 border border-soft px-3 focus-within:border-ink">
            <svg aria-hidden="true" className="shrink-0" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="8.5" cy="8.5" r="6.5" />
              <path d="m13 13 5 5" />
            </svg>
            <input
              type="search"
              aria-label="Search by name or role"
              placeholder="Name or role"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="min-h-11 w-full min-w-0 text-base placeholder:text-muted focus:outline-none"
            />
          </label>
          <select
            aria-label="Team year"
            className="min-h-11 cursor-pointer border border-soft bg-white px-3 text-base phone:px-1"
            value={year}
            onChange={(event) => setYear(event.target.value)}
          >
            <option value="">All years</option>
            {years.map((y) => <option key={y} value={y}>{term(y)}</option>)}
          </select>
        </div>
      </div>
      <ul className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 phone:gap-x-3 phone:gap-y-5">
        {members.map((member) => (
          <MemberCard key={member.id} member={member} root={root} selected={member.id === selected} />
        ))}
      </ul>
      {!members.length && (
        <div className="py-12 text-center">
          <p>No one matches this search.</p>
          <button
            className="min-h-11 cursor-pointer font-medium underline"
            onClick={() => { setQuery(''); setYear(''); }}
          >
            Show everyone
          </button>
        </div>
      )}
    </section>
  );
}

export function Team() {
  const root = useHref('/');
  const { hash, key } = useLocation();
  const selected = hash.startsWith('#member-') ? hash.slice(8) : null;

  useEffect(() => {
    if (selected || hash === '#directory' || hash === '#team') {
      document.getElementById(hash.slice(1))?.focus({ preventScroll: true });
    }
  }, [hash, key, selected]);

  return (
    <section id="team" tabIndex={-1} className="mx-auto max-w-7xl px-6 pb-page focus:outline-none phone:px-5" aria-labelledby="team-h">
      <div className="grid items-center gap-10 py-9 compact:grid-cols-1 compact:gap-4 compact:py-7 min-[901px]:grid-cols-[2fr_3fr]">
        <div>
          <h1 id="team-h" className="mb-4 text-section">{TEAM.length} people built this club.</h1>
          <p className="max-w-[44ch] text-copy">
            Meet the students and faculty behind DSAI from 2018 to 2026. Each dot links to one person’s card.
          </p>
          <Link to="#directory" className="mt-3 inline-flex min-h-11 items-center gap-2 font-medium underline underline-offset-4">
            Browse everyone <span aria-hidden="true">↓</span>
          </Link>
        </div>
        <TeamMap selected={selected} />
      </div>
      {/* Reset filters on navigation so the linked card exists before scroll restoration. */}
      <Directory key={key} root={root} selected={selected} />
      <h2 className="mt-page border-t-2 border-ink pt-6 text-[clamp(28px,3vw,38px)]">Club photos</h2>
      <ul
        className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4 phone:grid-cols-2 phone:gap-3"
        aria-label="Club events"
      >
        {PHOTOS.map((photo) => {
          const p = {
            ...photo,
            src: root + photo.src.slice(1),
          };
          return (
            <li key={p.src}>
              <figure>
                <picture>
                  <source
                    type="image/avif"
                    srcSet={`${p.src}-640.avif 640w, ${p.src}-1200.avif 1200w`}
                    sizes="(max-width: 600px) 50vw, 25vw"
                  />
                  <source
                    type="image/webp"
                    srcSet={`${p.src}-640.webp 640w, ${p.src}-1200.webp 1200w`}
                    sizes="(max-width: 600px) 50vw, 25vw"
                  />
                  <img
                    className="aspect-3/2 h-auto w-full bg-tint object-cover grayscale hover:filter-none motion-safe:transition-[filter] motion-safe:duration-400"
                    src={`${p.src}-640.jpg`}
                    srcSet={`${p.src}-640.jpg 640w, ${p.src}-1200.jpg 1200w`}
                    sizes="(max-width: 600px) 50vw, 25vw"
                    width={p.w}
                    height={p.h}
                    alt={p.alt}
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
                <figcaption className="mt-2 text-[14px] text-muted">{p.caption}</figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
