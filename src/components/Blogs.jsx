
import { BLOGS } from '../config/blogs';
import { ext } from '../config/links';
import { BlogCover } from './BlogCover';

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export function Blogs() {
  return (
    <section
      className="mx-auto max-w-7xl px-6 py-page phone:px-5"
      id="blogs"
      aria-labelledby="blogs-h"
    >
      {/* Section heading */}
      <div className="mb-12 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="mb-3 font-mono text-sm uppercase tracking-widest text-muted">
            Ideas / Research / Knowledge
          </p>

          <h1 className="mb-3.5 text-section" id="blogs-h">
            Club blogs.
          </h1>

          <p className="max-w-[600px] text-copy">
            Tutorials, experiments and research notes written by
            members of the DSAI community.
          </p>
        </div>

        <p className="font-mono text-sm text-muted">
          {String(BLOGS.length).padStart(2, '0')} ARTICLES
        </p>
      </div>

      {/* Blog cards */}
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-x-7 gap-y-14">

        {BLOGS.map((post, index) => (
          <li key={post.url}>
            <a
              className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
              href={post.url}
              {...ext(post.url)}
              aria-label={`${post.title}, by ${post.author}. Opens original article in a new tab.`}
            >
              {/* Cover image */}
              <div className="overflow-hidden">
                <div className="motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover:scale-[1.025]">
                  <BlogCover name={post.cover} />
                </div>
              </div>

              {/* Category and article number */}
              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="font-mono text-xs uppercase tracking-wider text-muted">
                  {post.category}
                </span>

                <span className="font-mono text-xs text-muted">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </div>

              {/* Author and publication date */}
              <div className="mt-3 mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-line pb-3 text-[15px] text-copy">
                <span>{post.author}</span>

                <time
                  className="font-mono text-[13px] leading-[normal] text-muted"
                  dateTime={post.date}
                >
                  {dateFormat.format(new Date(`${post.date}T00:00:00Z`))}
                </time>
              </div>

              {/* Article title */}
              <h2 className="flex justify-between gap-3 text-[clamp(23px,2vw,28px)] leading-[1.15] motion-safe:transition-colors motion-safe:duration-200 group-hover:text-muted">
                {post.title}

                <svg
                  className="mt-1 flex-none motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 20 20 4M5 4h15v15"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                </svg>
              </h2>
            </a>
          </li>
        ))}

      </ul>

      {/* Archive note */}
      <div className="mt-16 border-t border-line pt-5">
        <p className="text-sm text-muted">
          Explore the original DSAI article archive for these posts.
        </p>
      </div>
    </section>
  );
}
