import { Link } from 'react-router';
import { EVENTS } from '../config/events';

const years = [...new Set(EVENTS.map((event) => event.year))].sort((a, b) => b - a);
const archive = years.map((year) => ({
  year,
  events: EVENTS.filter((event) => event.year === year),
}));

function eventCount(count) {
  return count === 1 ? '1 event' : count + ' events';
}

export function Events() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-page" id="events">
      <div className="mb-12 grid grid-cols-2 items-end gap-8 compact:mb-8 compact:grid-cols-1 compact:gap-4">
        <div>
          <h1 className="mb-3.5 text-section">Club events.</h1>
          <p className="max-w-[420px] text-copy">
            Explore our workshops, talks and hackathons by year. Each dot represents one event.
          </p>
        </div>
        <nav className="grid grid-cols-[repeat(auto-fit,minmax(38px,1fr))]" aria-label="Jump to year">
          {archive.map(({ year, events }) => (
            <Link
              key={year}
              to={'#year-' + year}
              aria-label={year + ', ' + eventCount(events.length)}
              className="flex flex-col items-center justify-end gap-3 border-b border-ink py-3 font-mono text-[15px] leading-[normal] font-medium hover:bg-ink hover:text-white focus-visible:bg-ink focus-visible:text-white compact:text-[13px]"
            >
              <span className="grid gap-1.25" aria-hidden="true">
                {events.map((event) => (
                  <span key={event.title} className="size-3 rounded-full bg-current" />
                ))}
              </span>
              {year}
            </Link>
          ))}
        </nav>
      </div>
      {archive.map(({ year, events }) => (
        <section
          className="grid scroll-mt-5 grid-cols-[22%_1fr] grid-rows-[auto_1fr] border-t-2 border-ink compact:grid-cols-[1fr_auto] compact:items-center"
          key={year}
          id={'year-' + year}
          aria-labelledby={'heading-' + year}
        >
          <div className="pt-7.5 compact:flex compact:items-baseline compact:gap-3 compact:pt-5">
            <h2 id={'heading-' + year} className="mb-1.5 text-[clamp(36px,4vw,56px)] leading-none">
              {year}
            </h2>
            <span className="font-mono text-[14px] font-medium text-muted">{eventCount(events.length)}</span>
          </div>
          <ul className="col-start-2 row-span-2 row-start-1 compact:col-span-full compact:row-span-1 compact:row-start-2">
            {events.map((event) => (
              <li
                key={event.title}
                className="grid grid-cols-[22%_1fr] gap-5 border-t border-line py-8 first:border-t-0 compact:grid-cols-1 compact:gap-2 compact:pt-5 compact:pb-7"
              >
                <div className="pt-1 font-mono text-[14px] font-medium tracking-[0.04em] text-muted uppercase compact:flex compact:flex-wrap compact:justify-between compact:text-[13px]">
                  {event.type}
                  {event.date && <span className="block tracking-normal normal-case">{event.date}</span>}
                </div>
                <div>
                  <h3 className="mb-2 text-[clamp(23px,2.2vw,30px)] leading-[1.15]">{event.title}</h3>
                  <p className="max-w-[66ch] text-copy">{event.summary}</p>
                </div>
              </li>
            ))}
          </ul>
          <Link
            className="place-self-start py-3 text-[14px] underline underline-offset-3 hover:text-muted compact:pt-5.5 compact:pb-0.5"
            to="#events"
          >
            Back to years ↑
          </Link>
        </section>
      ))}
    </div>
  );
}
