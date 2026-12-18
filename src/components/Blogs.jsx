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
    <section className="wrap blogs" id="blogs" aria-labelledby="blogs-h">
      <h1 className="h2" id="blogs-h">Club blogs.</h1>
      <p className="lede">Tutorials and research notes by DSAI members. Each post opens in the original club archive.</p>
      <ul className="blog-list">
        {BLOGS.map((post) => (
          <li key={post.url}>
            <a className="blog-post" href={post.url} {...ext(post.url)}>
              <BlogCover name={post.cover} />
              <div className="blog-post__byline">
                <span>{post.author}</span>
                <time dateTime={post.date}>{dateFormat.format(new Date(post.date))}</time>
              </div>
              <h2>
                {post.title}
                <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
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
