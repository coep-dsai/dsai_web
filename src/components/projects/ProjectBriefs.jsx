import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router';
import { GROUPS, PROJECTS, TARGET } from '../../config/projects';
import { fieldNames, RepoLink } from './shared';

function Fact({ label, children }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="leading-snug">{children}</dd>
    </div>
  );
}

function Brief({ project, open }) {
  const { id, title, summary, problem, stack } = project;
  return (
    <details id={id} open={open} className="group scroll-mt-3 border-b border-line">
      <summary className="grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] gap-x-5 py-5 [&::-webkit-details-marker]:hidden">
        <h4 className="font-display text-2xl leading-tight font-bold decoration-2 underline-offset-5 group-[:not([open])]:hover:underline phone:text-[21px]">
          {title}
        </h4>
        <svg
          aria-hidden="true"
          className="row-span-2 mt-0.5 group-open:rotate-45 motion-safe:transition-transform motion-safe:duration-200"
          width="24"
          height="24"
          viewBox="0 0 24 24"
        >
          <path d="M12 3v18M3 12h18" stroke="currentColor" strokeWidth="2" />
        </svg>
        <p className="col-start-1 mt-1 text-copy">{summary}</p>
      </summary>
      <div className="grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-x-12 gap-y-7 pt-1.5 pb-8.5 phone:grid-cols-1">
        <div>
          <h5 className="mb-2 font-semibold">The problem</h5>
          <p className="max-w-[66ch] text-lg leading-normal phone:text-[17px]">{problem}</p>
        </div>
        <dl className="grid content-start gap-3.5">
          <Fact label="Target">{TARGET}</Fact>
          <Fact label="Fields">{fieldNames(project)}</Fact>
          <Fact label="Planned stack">{stack}</Fact>
          <Fact label="Code">
            <RepoLink project={project} />
          </Fact>
        </dl>
      </div>
    </details>
  );
}

export function ProjectBriefs() {
  const { hash, key } = useLocation();

  // Open a linked brief before ScrollRestoration measures where it is.
  useLayoutEffect(() => {
    const id = hash.slice(1);
    if (!PROJECTS.some((project) => project.id === id)) return;
    const brief = document.getElementById(id);
    brief.open = true;
    brief.querySelector('summary').focus({ preventScroll: true });
  }, [hash, key]);

  return (
    <section className="mx-auto w-full max-w-7xl px-6 py-page phone:px-5" aria-labelledby="briefs-h">
      <h2 id="briefs-h" className="text-[clamp(30px,3.6vw,48px)] leading-[1.05]">
        Project briefs
      </h2>
      <p className="mt-2.5 mb-9 max-w-[64ch] text-copy">
        The problem each team is working on and what they plan to build it with.
      </p>
      {GROUPS.map((group) => (
        <section
          key={group}
          className="grid grid-cols-[240px_minmax(0,1fr)] gap-x-10 border-t-2 border-ink not-last:mb-11 compact:grid-cols-1"
        >
          <h3 className="sticky top-header self-start pt-5.5 text-[22px] leading-tight compact:static compact:pb-0.5 compact:text-xl compact:text-muted">
            {group}
          </h3>
          <div>
            {PROJECTS.filter((project) => project.group === group).map((project) => (
              <Brief key={project.id} project={project} open={project === PROJECTS[0]} />
            ))}
          </div>
        </section>
      ))}
    </section>
  );
}
