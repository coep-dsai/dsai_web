
export const links = {
  github: 'https://github.com/coepdsai',
  linkedin: 'https://www.linkedin.com/company/dsaicoep/',
  instagram: 'https://www.instagram.com/dsai_coep/',
};

export const footerLinks = [
  {
    label: 'GitHub',
    href: links.github,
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

/**
 * Open external links in a new tab, safely.
 */
export const ext = (href) =>
  isExternal(href)
    ? {
        target: '_blank',
        rel: 'noopener noreferrer',
      }
    : {};
