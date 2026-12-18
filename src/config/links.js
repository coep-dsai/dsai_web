// Replace the placeholder anchors once the club supplies the official URLs.
export const links = {
  github: '#github', // TODO: GitHub organisation
  blog: '#blog', // TODO: club blog
  linkedin: '#linkedin', // TODO: LinkedIn page
  instagram: '#instagram', // TODO: Instagram account
  joinForm: '#join-form', // TODO: membership form
  community: '#community', // TODO: community invitation
};

export const footerLinks = [
  {
    label: 'GitHub',
    href: links.github,
  },
  {
    label: 'Blog',
    href: links.blog,
  },
  {
    label: 'LinkedIn',
    href: links.linkedin,
  },
  {
    label: 'Instagram',
    href: links.instagram,
  },
];
export const isExternal = (href) => /^https?:/.test(href);

/** Open external links in a new tab, safely. */
export const ext = (href) =>
  isExternal(href)
    ? {
        target: '_blank',
        rel: 'noopener noreferrer',
      }
    : {};
