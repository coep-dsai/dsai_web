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
    <div className="wrap events" id="events">
      <div className="events__intro">
        <div>
          <h1 className="h2">Club events.</h1>
          <p className="lede">Explore our workshops, talks and hackathons by year. Each dot represents one event.</p>
        </div>
        <nav className="years" aria-label="Jump to year">
          {archive.map(({ year, events }) => (
            <Link key={year} to={'#year-' + year} aria-label={year + ', ' + eventCount(events.length)}>
              <span className="years__dots" aria-hidden="true">
                {events.map((event) => <span key={event.title} />)}
              </span>
              {year}
            </Link>
          ))}
        </nav>
      </div>
      {archive.map(({ year, events }) => (
        <section className="event-year" key={year} id={'year-' + year} aria-labelledby={'heading-' + year}>
          <div className="event-year__label">
            <h2 id={'heading-' + year}>{year}</h2>
            <span>{eventCount(events.length)}</span>
          </div>
          <ul>
            {events.map((event) => (
              <li key={event.title}>
                <div className="event-meta">
                  {event.type}
                  {event.date && <span>{event.date}</span>}
                </div>
                <div>
                  <h3>{event.title}</h3>
                  <p>{event.summary}</p>
                </div>
              </li>
            ))}
          </ul>
          <Link className="event-year__back" to="#events">Back to years ↑</Link>
        </section>
      ))}
    </div>
  );
}
