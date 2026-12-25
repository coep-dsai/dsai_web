import { useEffect, useState } from 'react';
import { Link, useHref } from 'react-router';
import { EVENTS } from '../config/events';

const years = [...new Set(EVENTS.map((event) => event.year))].sort((a, b) => b - a);
const archive = years.map((year) => ({
  year,
  events: EVENTS.filter((event) => event.year === year),
}));

function eventCount(count) {
  return count === 1 ? '1 event' : count + ' events';
}

function isPanoramic(photo) {
  return photo.w / photo.h > 2.1;
}

function PhotoLightbox({ photos, index, onClose, onNavigate, root }) {
  const photo = photos[index];

  useEffect(() => {
    function handleKey(event) {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft' && photos.length > 1) {
        onNavigate((index - 1 + photos.length) % photos.length);
      }
      if (event.key === 'ArrowRight' && photos.length > 1) {
        onNavigate((index + 1) % photos.length);
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [index, onClose, onNavigate, photos.length]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={photo.caption || photo.alt}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/90 p-6 phone:p-3"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-5xl flex-col gap-3 bg-white p-4 phone:p-3"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line pb-2.5">
          <p className="font-mono text-[13px] font-medium text-muted">
            {index + 1} / {photos.length} — {photo.caption || photo.alt}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photograph"
            className="shrink-0 cursor-pointer border border-ink px-2.5 py-1 font-mono text-[12px] font-medium uppercase hover:bg-ink hover:text-white focus-visible:bg-ink focus-visible:text-white"
          >
            Close ✕
          </button>
        </div>
        <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-tint">
          <img
            src={root + photo.src.slice(1)}
            width={photo.w}
            height={photo.h}
            alt={photo.alt}
            className="max-h-[72vh] w-auto max-w-full object-contain"
          />
        </div>
        {photos.length > 1 && (
          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate((index - 1 + photos.length) % photos.length)}
              className="cursor-pointer border border-ink px-3 py-1.5 font-mono text-[13px] font-medium hover:bg-ink hover:text-white focus-visible:bg-ink focus-visible:text-white"
            >
              ← Previous
            </button>
            <button
              type="button"
              onClick={() => onNavigate((index + 1) % photos.length)}
              className="cursor-pointer border border-ink px-3 py-1.5 font-mono text-[13px] font-medium hover:bg-ink hover:text-white focus-visible:bg-ink focus-visible:text-white"
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function Events() {
  const root = useHref('/');
  const [lightbox, setLightbox] = useState(null);

  return (
    <div className="mx-auto max-w-7xl px-6 py-page phone:px-5" id="events">
      <div className="mb-12 grid grid-cols-2 items-end gap-8 compact:mb-8 compact:grid-cols-1 compact:gap-5">
        <div>
          <h1 className="mb-3.5 text-section">Club events.</h1>
          <p className="max-w-[46ch] text-copy">
            Explore our workshops, talks and hackathons by year. Each dot represents one event, arranged from newest to oldest.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-5 font-mono text-[12px] text-muted" aria-label="Timeline marker legend">
            <span className="inline-flex items-center gap-2">
              <span className="size-2.5 rounded-full bg-ink" aria-hidden="true" />
              Dated in report
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="size-2.5 rounded-full border-2 border-ink bg-white" aria-hidden="true" />
              Year only
            </span>
          </div>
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
                  <span
                    key={event.title}
                    className={
                      event.date
                        ? 'size-3 rounded-full bg-current'
                        : 'size-3 rounded-full border-2 border-current bg-transparent'
                    }
                  />
                ))}
              </span>
              {year}
            </Link>
          ))}
        </nav>
      </div>

      {archive.map(({ year, events }) => (
        <section
          className="grid scroll-mt-5 grid-cols-[20%_1fr] grid-rows-[auto_1fr] border-t-2 border-ink compact:grid-cols-[1fr_auto] compact:items-center"
          key={year}
          id={'year-' + year}
          aria-labelledby={'heading-' + year}
        >
          <div className="pt-8 pr-4 compact:flex compact:items-baseline compact:gap-3 compact:pt-6">
            <h2 id={'heading-' + year} className="mb-1.5 text-[clamp(36px,4vw,56px)] leading-none">
              {year}
            </h2>
            <span className="font-mono text-[14px] font-medium text-muted">{eventCount(events.length)}</span>
          </div>

          <ol className="relative col-start-2 row-span-2 row-start-1 compact:col-span-full compact:row-span-1 compact:row-start-2">
            {/* Vertical timeline line connecting event markers within the year */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 bottom-0 left-[8px] w-px -translate-x-1/2 bg-subtle"
            />
            {events.map((event) => {
              const paragraphs = event.details?.length ? event.details : [event.summary];
              const hasDate = Boolean(event.date);
              return (
                <li
                  key={event.title}
                  className="relative grid grid-cols-[22%_1fr] gap-5 border-t border-line py-8 pl-9 first:border-t-0 compact:grid-cols-1 compact:gap-2.5 compact:pt-5 compact:pb-7 compact:pl-8"
                >
                  {/* Individual timeline dot/marker */}
                  <span
                    aria-hidden="true"
                    className={
                      hasDate
                        ? 'absolute top-[37px] left-[8px] size-3 -translate-x-1/2 rounded-full bg-ink ring-4 ring-white compact:top-[25px]'
                        : 'absolute top-[37px] left-[8px] size-3 -translate-x-1/2 rounded-full border-2 border-ink bg-white ring-4 ring-white compact:top-[25px]'
                    }
                  />
                  {/* Hide trailing vertical line segment cleanly on very last item only if desired — keep continuous rail per year */}
                  <div className="min-w-0 pt-0.5 font-mono text-[13px] font-medium tracking-[0.04em] text-muted compact:flex compact:flex-wrap compact:items-baseline compact:gap-x-4 compact:gap-y-1">
                    <span className="block text-ink uppercase">{event.type}</span>
                    <span className="mt-1 block tracking-normal normal-case compact:mt-0">
                      {hasDate ? event.date : String(event.year)}
                    </span>
                    {event.time && (
                      <span className="mt-0.5 block text-[12px] font-normal tracking-normal normal-case compact:mt-0">
                        {event.time}
                      </span>
                    )}
                    {event.venue && (
                      <span className="mt-1.5 block text-[12px] font-normal tracking-normal normal-case compact:mt-0">
                        {event.venue}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <h3 className="mb-3 text-[clamp(22px,2.2vw,30px)] leading-[1.15]">{event.title}</h3>
                    <div className="space-y-3">
                      {paragraphs.map((text, pIdx) => (
                        <p key={pIdx} className="max-w-[68ch] text-copy">
                          {text}
                        </p>
                      ))}
                    </div>

                    {event.links?.length > 0 && (
                      <div className="mt-5">
                        <p className="mb-2 font-mono text-[11px] font-medium tracking-[0.08em] text-muted uppercase">
                          Relevant links
                        </p>
                        <ul className="flex flex-wrap gap-2.5">
                          {event.links.map((link) => (
                            <li key={link.url}>
                              <a
                                href={link.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-9 items-center gap-1.5 border border-ink px-3 py-1.5 font-mono text-[12px] font-medium text-ink transition-colors hover:bg-ink hover:text-white focus-visible:bg-ink focus-visible:text-white"
                              >
                                {link.label}
                                <span aria-hidden="true">↗</span>
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {event.photos?.length > 0 && (
                      <div
                        className="mt-6 grid grid-cols-2 gap-3.5 phone:grid-cols-1"
                        aria-label={'Photographs from ' + event.title}
                      >
                        {event.photos.map((photo, photoIdx) => {
                          const wide = isPanoramic(photo) || (event.photos.length === 1);
                          return (
                            <figure
                              key={photo.src}
                              className={wide ? 'col-span-2 phone:col-span-1' : ''}
                            >
                              <button
                                type="button"
                                onClick={() => setLightbox({ photos: event.photos, index: photoIdx })}
                                aria-label={'Enlarge photograph: ' + (photo.caption || photo.alt)}
                                className="group block w-full cursor-pointer overflow-hidden border border-line bg-tint text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                              >
                                <img
                                  src={root + photo.src.slice(1)}
                                  width={photo.w}
                                  height={photo.h}
                                  alt={photo.alt}
                                  loading="lazy"
                                  decoding="async"
                                  className="block h-auto w-full object-contain transition-transform duration-300 group-hover:scale-[1.015]"
                                />
                              </button>
                              {photo.caption && (
                                <figcaption className="mt-1.5 font-mono text-[11px] leading-[1.4] text-muted">
                                  {photo.caption}
                                </figcaption>
                              )}
                            </figure>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>

          <Link
            className="place-self-start py-3 text-[14px] underline underline-offset-3 hover:text-muted compact:pt-6 compact:pb-0.5"
            to="#events"
          >
            Back to years ↑
          </Link>
        </section>
      ))}

      {lightbox && (
        <PhotoLightbox
          photos={lightbox.photos}
          index={lightbox.index}
          root={root}
          onClose={() => setLightbox(null)}
          onNavigate={(index) => setLightbox((prev) => (prev ? { ...prev, index } : null))}
        />
      )}
    </div>
  );
}
