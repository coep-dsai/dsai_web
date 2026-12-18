/**
 * External links in one place.
 * GitHub, LinkedIn and Instagram are the club's accounts as linked from the previous
 * version of this site (commit 2b0318b). Confirm they are still current.
 */
export const links = {
  // TODO: confirm. This repo lives under github.com/coep-dsai; the old site linked github.com/dsai-coep.
  github: 'https://github.com/coep-dsai',
  // The old site's "Blog" button pointed here. TODO: confirm it is still live.
  blog: 'https://coepdsai.github.io/',
  // TODO: confirm (taken from the old site).
  linkedin: 'https://www.linkedin.com/company/dsaicoep/',
  // TODO: confirm (taken from the old site).
  instagram: 'https://www.instagram.com/dsai_coep/',
  // TODO: real community group invite link (WhatsApp / Discord / etc.).
  community: '#community',
  // TODO: real join form URL (e.g. a Google Form). Until then the button scrolls to #join.
  joinForm: '#join-form',
} as const;

/** Prefix a path in public/ with Vite's base URL, so the site also works from a subpath. */
export const asset = (path: string) => import.meta.env.BASE_URL + path.replace(/^\//, '');

export const footerLinks: { label: string; href: string }[] = [
  { label: 'GitHub', href: links.github },
  { label: 'Blog', href: links.blog },
  { label: 'LinkedIn', href: links.linkedin },
  { label: 'Instagram', href: links.instagram },
];

export const isExternal = (href: string) => /^https?:/.test(href);

/** Open external links in a new tab, safely. */
export const ext = (href: string) => (isExternal(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {});
