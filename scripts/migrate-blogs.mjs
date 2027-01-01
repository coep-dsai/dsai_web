
import { mkdir, writeFile, access } from 'node:fs/promises';
import path from 'node:path';

const articles = [
  {
    slug: 'python-basics',
    source: '2020/03/01/python-basics.html',
  },
  {
    slug: 'machine-learning',
    source: '2020/03/03/ml-with-python.html',
  },
  {
    slug: 'object-detection',
    source: '2020/04/06/object-detection-and-instance-segmentation-overview.html',
  },
  {
    slug: 'adversarial-reprogramming',
    source: '2020/04/21/adversarial-reprogramming.html',
  },
  {
    slug: 'arima-model',
    source: '2020/05/15/arima-model.html',
  },
  {
    slug: 'debiasing-face-detection',
    source: '2020/09/2020-10-13-Debiasing-facial-detection-system.html',
  },
];

function extractPostBody(html, source) {
  const opening =
    /<div\b(?=[^>]*\bclass=["'][^"']*\bpost-body\b[^"']*["'])[^>]*>/i;

  const match = opening.exec(html);

  if (!match) {
    throw new Error(`Could not find article body in ${source}`);
  }

  const start = match.index;
  const tags = /<\/?div\b[^>]*>/gi;

  tags.lastIndex = start;

  let depth = 0;
  let tag;

  while ((tag = tags.exec(html))) {
    if (/^<\/div/i.test(tag[0])) {
      depth--;
    } else if (!/\/>$/.test(tag[0])) {
      depth++;
    }

    if (depth === 0) {
      return html.slice(start, tags.lastIndex);
    }
  }

  throw new Error(`Could not find end of article body in ${source}`);
}

async function fileExists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function migrateArticle(article) {
  console.log(`\n====================================`);
  console.log(`Migrating: ${article.slug}`);
  console.log(`====================================`);

  const sourceUrl =
    `https://raw.githubusercontent.com/coepdsai/coepdsai.github.io/master/${article.source}`;

  const response = await fetch(sourceUrl);

  if (!response.ok) {
    throw new Error(
      `Could not download article: ${sourceUrl} (${response.status})`
    );
  }

  const originalHtml = await response.text();

  let body = extractPostBody(originalHtml, article.source);

  // Remove original author paragraph.
  // Author information is displayed separately on the new article page.
  body = body.replace(
    /^\s*<p>\s*Author:\s*[\s\S]*?<\/p>/i,
    ''
  );

  const imageFolder = path.resolve(
    'public',
    'assets',
    'blogs',
    article.slug
  );

  await mkdir(imageFolder, { recursive: true });

  const imageTags = [...body.matchAll(/<img\b[^>]*>/gi)];

  const downloaded = new Map();

  let successfulImages = 0;
  let failedImages = 0;

  for (const match of imageTags) {
    const imageTag = match[0];

    const srcMatch = imageTag.match(
      /\bsrc=["']([^"']+)["']/i
    );

    if (!srcMatch) {
      continue;
    }

    const originalSrc = srcMatch[1].replaceAll('&amp;', '&');

    const imageUrl = new URL(
      originalSrc,
      'https://coepdsai.github.io/'
    ).href;

    // Reuse an image if the same URL occurs more than once.
    if (downloaded.has(imageUrl)) {
      const localPath = downloaded.get(imageUrl);

      const updatedTag = imageTag.replace(
        srcMatch[0],
        `src="${localPath}"`
      );

      body = body.replace(imageTag, updatedTag);
      continue;
    }

    try {
      const imageResponse = await fetch(imageUrl);

      if (!imageResponse.ok) {
        throw new Error(`HTTP ${imageResponse.status}`);
      }

      const contentType = (
        imageResponse.headers.get('content-type') || ''
      ).split(';')[0];

      const extensionFromUrl =
        new URL(imageUrl).pathname.match(
          /\.(png|jpe?g|gif|webp|svg)$/i
        )?.[0];

      const extensionFromType = {
        'image/png': '.png',
        'image/jpeg': '.jpg',
        'image/gif': '.gif',
        'image/webp': '.webp',
        'image/svg+xml': '.svg',
      }[contentType];

      const extension = (
        extensionFromUrl || extensionFromType || '.jpg'
      ).toLowerCase();

      const filename =
        `image-${String(successfulImages + 1).padStart(2, '0')}${extension}`;

      const destination = path.join(
        imageFolder,
        filename
      );

      // Reuse an existing downloaded image where possible.
      const localPath =
        `/assets/blogs/${article.slug}/${filename}`;

      if (!(await fileExists(destination))) {
        const bytes = Buffer.from(
          await imageResponse.arrayBuffer()
        );

        await writeFile(destination, bytes);
      }

      downloaded.set(imageUrl, localPath);

      const updatedTag = imageTag.replace(
        srcMatch[0],
        `src="${localPath}"`
      );

      body = body.replace(imageTag, updatedTag);

      successfulImages++;

      console.log(`  SUCCESS: ${filename}`);
    } catch (error) {
      failedImages++;

      console.warn(`  WARNING: Image unavailable`);
      console.warn(`  URL: ${imageUrl}`);
      console.warn(`  Reason: ${error.message}`);
      console.warn(`  Original URL retained.`);
    }
  }

  const outputFolder = path.resolve(
    'src',
    'content',
    'blogs'
  );

  await mkdir(outputFolder, { recursive: true });

  await writeFile(
    path.join(outputFolder, `${article.slug}.html`),
    body,
    'utf8'
  );

  console.log(`\nArticle: ${article.slug}`);
  console.log(`Images downloaded: ${successfulImages}`);
  console.log(`Images unavailable: ${failedImages}`);
  console.log(`Article HTML saved successfully.`);
}

async function main() {
  let completed = 0;
  let failed = 0;

  for (const article of articles) {
    try {
      await migrateArticle(article);
      completed++;
    } catch (error) {
      failed++;

      console.error(
        `\nFAILED ARTICLE: ${article.slug}`
      );

      console.error(error.message);
    }
  }

  console.log('\n====================================');
  console.log('BLOG MIGRATION SUMMARY');
  console.log('====================================');
  console.log(`Total articles: ${articles.length}`);
  console.log(`Completed: ${completed}`);
  console.log(`Failed: ${failed}`);
  console.log('====================================');
}

main();
