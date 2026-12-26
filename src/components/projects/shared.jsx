import { ext } from '../../config/links';
import { DOMAINS, repoUrl } from '../../config/projects';

const names = Object.fromEntries(DOMAINS);

export const fieldNames = ({ fields }) => fields.map((field) => names[field]).join(', ');

export function RepoLink({ project }) {
  const href = repoUrl(project.repo);
  return (
    <a className="inline-flex min-h-9 items-center gap-2 font-medium underline underline-offset-4" href={href} {...ext(href)}>
      {project.repo ? 'View on GitHub' : 'DSAI on GitHub'}
      <span className="sr-only">: {project.title}</span>
      <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none">
        <path d="M2 10l8-8M2 2h8v8" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    </a>
  );
}
