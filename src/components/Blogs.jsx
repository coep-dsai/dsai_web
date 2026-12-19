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
    <section className="mx-auto max-w-7xl px-6 py-page" id="blogs" aria-labelledby="blogs-h">
      <h1 className="mb-3.5 text-section" id="blogs-h">
        Club blogs.
      </h1>
      <p className="mb-10 max-w-[600px] text-copy">
        Tutorials and research notes by DSAI members. Each post opens in the original club archive.
      </p>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-x-7 gap-y-12">
        {BLOGS.map((post) => (
          <li key={post.url}>
            <a className="group block hover:text-muted" href={post.url} {...ext(post.url)}>
              <BlogCover name={post.cover} />
              <div className="mt-4 mb-2.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-line pb-2.5 text-[15px] text-copy">
                <span>{post.author}</span>
                <time className="font-mono text-[13px] leading-[normal]" dateTime={post.date}>
                  {dateFormat.format(new Date(post.date))}
                </time>
              </div>
              <h2 className="flex justify-between gap-3 text-[clamp(23px,2vw,28px)] leading-[1.15]">
                {post.title}
                <svg className="mt-0.75 flex-none" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 20 20 4M5 4h15v15" fill="none" stroke="currentColor" strokeWidth="2" />
                </svg>
              </h2>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
