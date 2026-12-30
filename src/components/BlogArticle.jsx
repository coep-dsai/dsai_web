
import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router';
import renderMathInElement from 'katex/contrib/auto-render';
import 'katex/dist/katex.min.css';

import { BLOGS } from '../config/blogs';

import python from '../content/blogs/python-basics.html?raw';
import machineLearning from '../content/blogs/machine-learning.html?raw';
import objectDetection from '../content/blogs/object-detection.html?raw';
import adversarial from '../content/blogs/adversarial-reprogramming.html?raw';
import arima from '../content/blogs/arima-model.html?raw';
import debiasing from '../content/blogs/debiasing-face-detection.html?raw';

const articleContent = {
  'python-basics': python,
  'machine-learning': machineLearning,
  'object-detection': objectDetection,
  'adversarial-reprogramming': adversarial,
  'arima-model': arima,
  'debiasing-face-detection': debiasing,
};

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

export function BlogArticle() {
  const { slug } = useParams();
  const contentRef = useRef(null);

  const post = BLOGS.find((item) => item.slug === slug);
  const html = articleContent[slug];

  const index = BLOGS.findIndex((item) => item.slug === slug);

  const previous = BLOGS[index - 1];

  const next = BLOGS[index + 1];

  useEffect(() => {
    const container = contentRef.current;
    if (!container) return;

    // Convert the legacy MathJax script tags used in older articles
    // into delimiters understood by KaTeX auto-render.
    container.querySelectorAll('script[type^="math/tex"]').forEach((formula) => {
      const displayMode = formula.type.includes('mode=display');
      const tex = formula.textContent.trim();
      const replacement = document.createTextNode(
        displayMode ? `$${tex}$` : `\\(${tex}\\)`
      );
      formula.replaceWith(replacement);
    });

    renderMathInElement(container, {
      delimiters: [
        { left: '$', right: '$', display: true },
        { left: '\\[', right: '\\]', display: true },
        { left: '\\(', right: '\\)', display: false },
        { left: '
  if (!post || !html) {
    return (
      <section className="mx-auto max-w-3xl px-6 py-page phone:px-5">
        <p className="mb-4 font-mono text-xs uppercase tracking-widest text-muted">
          DSAI / BLOGS
        </p>

        <h1 className="text-section">
          Article not found.
        </h1>

        <Link
          to="/blogs/"
          className="mt-6 inline-block underline underline-offset-4"
        >
          ← Back to all blogs
        </Link>
      </section>
    );
  }

  return (
    <article className="mx-auto max-w-4xl px-6 py-page phone:px-5">

      {/* Back navigation */}
      <Link
        to="/blogs/"
        className="mb-10 inline-flex items-center gap-2 border border-ink px-4 py-2 text-sm font-semibold text-ink transition-colors duration-200 hover:bg-ink hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
      >
        <span aria-hidden="true">←</span>
        All blogs
      </Link>

      {/* Article heading */}
      <header className="mb-12 border-b border-line pb-8">

        <p className="mb-4 font-mono text-xs uppercase tracking-widest text-muted">
          {post.category}
        </p>

        <h1 className="mb-6 text-section">
          {post.title}
        </h1>

        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">

          <span>
            By {post.author}
          </span>

          <time dateTime={post.date}>
            {dateFormat.format(
              new Date(`${post.date}T00:00:00Z`)
            )}
          </time>

        </div>
      </header>

      {/* Original article content */}
      <div
        className="
          blog-article-content
          text-copy

          [&_p]:my-5
          [&_p]:leading-8

          [&_h1]:my-8
          [&_h1]:text-3xl

          [&_h2]:my-8
          [&_h2]:text-2xl

          [&_h3]:my-7
          [&_h3]:text-xl

          [&_h4]:my-6
          [&_h4]:text-lg

          [&_ul]:my-5
          [&_ul]:list-disc
          [&_ul]:pl-7

          [&_ol]:my-5
          [&_ol]:list-decimal
          [&_ol]:pl-7

          [&_li]:my-2

          [&_a]:underline
          [&_a]:underline-offset-4

          [&_img]:mx-auto
          [&_img]:my-8
          [&_img]:h-auto
          [&_img]:max-w-full
          [&_img]:rounded-sm

          [&_blockquote]:my-6
          [&_blockquote]:border-l-2
          [&_blockquote]:border-ink
          [&_blockquote]:pl-5

          [&_pre]:my-6
          [&_pre]:overflow-x-auto
          [&_pre]:bg-tint
          [&_pre]:p-4

          [&_code]:font-mono
          [&_code]:text-sm

          [&_hr]:my-10
          [&_hr]:border-line
        "
        dangerouslySetInnerHTML={{ __html: html }}
      />

      {/* Previous and next articles */}
      <nav
        aria-label="Article navigation"
        className="mt-16 grid grid-cols-2 gap-5 border-t border-line pt-6"
      >

        <div>
          {previous && (
            <Link
              to={`/blogs/${previous.slug}/`}
              className="hover:underline"
            >
              <span className="block text-xs text-muted">
                ← Previous article
              </span>

              <span className="mt-2 block font-semibold">
                {previous.title}
              </span>
            </Link>
          )}
        </div>

        <div className="text-right">
          {next && (
            <Link
              to={`/blogs/${next.slug}/`}
              className="hover:underline"
            >
              <span className="block text-xs text-muted">
                Next article →
              </span>

              <span className="mt-2 block font-semibold">
                {next.title}
              </span>
            </Link>
          )}
        </div>

      </nav>

      {/* Back to archive */}
      <div className="mt-12 border-t border-line pt-6">
        <Link
          to="/blogs/"
          className="text-sm font-semibold underline underline-offset-4"
        >
          Explore all DSAI articles →
        </Link>
      </div>

    </article>
  );
}
, right: '
  if (!post || !html) {
    return (
      <section className="mx-auto max-w-3xl px-6 py-page phone:px-5">
        <p className="mb-4 font-mono text-xs uppercase tracking-widest text-muted">
          DSAI / BLOGS
        </p>

        <h1 className="text-section">
          Article not found.
        </h1>

        <Link
          to="/blogs/"
          className="mt-6 inline-block underline underline-offset-4"
        >
          ← Back to all blogs
        </Link>
      </section>
    );
  }

  return (
    <article className="mx-auto max-w-4xl px-6 py-page phone:px-5">

      {/* Back navigation */}
      <Link
        to="/blogs/"
        className="mb-10 inline-flex items-center gap-2 border border-ink px-4 py-2 text-sm font-semibold text-ink transition-colors duration-200 hover:bg-ink hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
      >
        <span aria-hidden="true">←</span>
        All blogs
      </Link>

      {/* Article heading */}
      <header className="mb-12 border-b border-line pb-8">

        <p className="mb-4 font-mono text-xs uppercase tracking-widest text-muted">
          {post.category}
        </p>

        <h1 className="mb-6 text-section">
          {post.title}
        </h1>

        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">

          <span>
            By {post.author}
          </span>

          <time dateTime={post.date}>
            {dateFormat.format(
              new Date(`${post.date}T00:00:00Z`)
            )}
          </time>

        </div>
      </header>

      {/* Original article content */}
      <div
        className="
          blog-article-content
          text-copy

          [&_p]:my-5
          [&_p]:leading-8

          [&_h1]:my-8
          [&_h1]:text-3xl

          [&_h2]:my-8
          [&_h2]:text-2xl

          [&_h3]:my-7
          [&_h3]:text-xl

          [&_h4]:my-6
          [&_h4]:text-lg

          [&_ul]:my-5
          [&_ul]:list-disc
          [&_ul]:pl-7

          [&_ol]:my-5
          [&_ol]:list-decimal
          [&_ol]:pl-7

          [&_li]:my-2

          [&_a]:underline
          [&_a]:underline-offset-4

          [&_img]:mx-auto
          [&_img]:my-8
          [&_img]:h-auto
          [&_img]:max-w-full
          [&_img]:rounded-sm

          [&_blockquote]:my-6
          [&_blockquote]:border-l-2
          [&_blockquote]:border-ink
          [&_blockquote]:pl-5

          [&_pre]:my-6
          [&_pre]:overflow-x-auto
          [&_pre]:bg-tint
          [&_pre]:p-4

          [&_code]:font-mono
          [&_code]:text-sm

          [&_hr]:my-10
          [&_hr]:border-line
        "
        dangerouslySetInnerHTML={{ __html: html }}
      />

      {/* Previous and next articles */}
      <nav
        aria-label="Article navigation"
        className="mt-16 grid grid-cols-2 gap-5 border-t border-line pt-6"
      >

        <div>
          {previous && (
            <Link
              to={`/blogs/${previous.slug}/`}
              className="hover:underline"
            >
              <span className="block text-xs text-muted">
                ← Previous article
              </span>

              <span className="mt-2 block font-semibold">
                {previous.title}
              </span>
            </Link>
          )}
        </div>

        <div className="text-right">
          {next && (
            <Link
              to={`/blogs/${next.slug}/`}
              className="hover:underline"
            >
              <span className="block text-xs text-muted">
                Next article →
              </span>

              <span className="mt-2 block font-semibold">
                {next.title}
              </span>
            </Link>
          )}
        </div>

      </nav>

      {/* Back to archive */}
      <div className="mt-12 border-t border-line pt-6">
        <Link
          to="/blogs/"
          className="text-sm font-semibold underline underline-offset-4"
        >
          Explore all DSAI articles →
        </Link>
      </div>

    </article>
  );
}
, display: false },
      ],
      throwOnError: false,
      strict: 'ignore',
    });
  }, [slug, html]);

  if (!post || !html) {
    return (
      <section className="mx-auto max-w-3xl px-6 py-page phone:px-5">
        <p className="mb-4 font-mono text-xs uppercase tracking-widest text-muted">
          DSAI / BLOGS
        </p>

        <h1 className="text-section">
          Article not found.
        </h1>

        <Link
          to="/blogs/"
          className="mt-6 inline-block underline underline-offset-4"
        >
          ← Back to all blogs
        </Link>
      </section>
    );
  }

  return (
    <article className="mx-auto max-w-4xl px-6 py-page phone:px-5">

      {/* Back navigation */}
      <Link
        to="/blogs/"
        className="mb-10 inline-flex items-center gap-2 border border-ink px-4 py-2 text-sm font-semibold text-ink transition-colors duration-200 hover:bg-ink hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
      >
        <span aria-hidden="true">←</span>
        All blogs
      </Link>

      {/* Article heading */}
      <header className="mb-12 border-b border-line pb-8">

        <p className="mb-4 font-mono text-xs uppercase tracking-widest text-muted">
          {post.category}
        </p>

        <h1 className="mb-6 text-section">
          {post.title}
        </h1>

        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">

          <span>
            By {post.author}
          </span>

          <time dateTime={post.date}>
            {dateFormat.format(
              new Date(`${post.date}T00:00:00Z`)
            )}
          </time>

        </div>
      </header>

      {/* Original article content */}
      <div
        className="
          blog-article-content
          text-copy

          [&_p]:my-5
          [&_p]:leading-8

          [&_h1]:my-8
          [&_h1]:text-3xl

          [&_h2]:my-8
          [&_h2]:text-2xl

          [&_h3]:my-7
          [&_h3]:text-xl

          [&_h4]:my-6
          [&_h4]:text-lg

          [&_ul]:my-5
          [&_ul]:list-disc
          [&_ul]:pl-7

          [&_ol]:my-5
          [&_ol]:list-decimal
          [&_ol]:pl-7

          [&_li]:my-2

          [&_a]:underline
          [&_a]:underline-offset-4

          [&_img]:mx-auto
          [&_img]:my-8
          [&_img]:h-auto
          [&_img]:max-w-full
          [&_img]:rounded-sm

          [&_blockquote]:my-6
          [&_blockquote]:border-l-2
          [&_blockquote]:border-ink
          [&_blockquote]:pl-5

          [&_pre]:my-6
          [&_pre]:overflow-x-auto
          [&_pre]:bg-tint
          [&_pre]:p-4

          [&_code]:font-mono
          [&_code]:text-sm

          [&_hr]:my-10
          [&_hr]:border-line
        "
        dangerouslySetInnerHTML={{ __html: html }}
      />

      {/* Previous and next articles */}
      <nav
        aria-label="Article navigation"
        className="mt-16 grid grid-cols-2 gap-5 border-t border-line pt-6"
      >

        <div>
          {previous && (
            <Link
              to={`/blogs/${previous.slug}/`}
              className="hover:underline"
            >
              <span className="block text-xs text-muted">
                ← Previous article
              </span>

              <span className="mt-2 block font-semibold">
                {previous.title}
              </span>
            </Link>
          )}
        </div>

        <div className="text-right">
          {next && (
            <Link
              to={`/blogs/${next.slug}/`}
              className="hover:underline"
            >
              <span className="block text-xs text-muted">
                Next article →
              </span>

              <span className="mt-2 block font-semibold">
                {next.title}
              </span>
            </Link>
          )}
        </div>

      </nav>

      {/* Back to archive */}
      <div className="mt-12 border-t border-line pt-6">
        <Link
          to="/blogs/"
          className="text-sm font-semibold underline underline-offset-4"
        >
          Explore all DSAI articles →
        </Link>
      </div>

    </article>
  );
}
