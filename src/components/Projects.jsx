import { useState } from 'react';
import { Link } from 'react-router';
import { ext } from '../config/links';
import { OTHER_REPOS, PROJECTS, repoUrl, TARGET } from '../config/projects';
import { ProjectBriefs } from './projects/ProjectBriefs';
import { ProjectGraph } from './projects/ProjectGraph';
import { fieldNames, RepoLink } from './projects/shared';

const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][PROJECTS.length] ?? PROJECTS.length;

function Facts({ project }) {
  return (
    <p className="mt-2 text-[15px] text-subtle">
      Target: {TARGET}
      <br />
      {fieldNames(project)}
    </p>
  );
}

function Actions({ project }) {
  return (
    <div className="flex w-45 flex-col items-start gap-2 **:focus-visible:outline-white compact:mt-3.5 compact:w-auto compact:flex-row compact:flex-wrap compact:items-center compact:gap-x-4.5">
      <Link
        to={'#' + project.id}
        className="inline-flex min-h-11 items-center gap-2.5 bg-white px-4.5 font-semibold whitespace-nowrap text-ink hover:bg-soft"
      >
        Read the brief
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M8 1v13M2 8l6 6 6-6" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </Link>
      <RepoLink project={project} />
    </div>
  );
}

function Explorer() {
  const [selected, setSelected] = useState(0);
  const [hovered, setHovered] = useState(-1);
  const [focused, setFocused] = useState(-1);
  // Preview one project across the list, graph and details. Clicking pins it.
  const active = hovered >= 0 ? hovered : focused >= 0 ? focused : selected;
  const project = PROJECTS[active];

  function selectProject(index) {
    setSelected(index);
    setHovered(-1);
    setFocused(-1);
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_24rem] border border-ink bg-white compact:grid-cols-1">
      <div className="flex min-h-100 flex-col border-r border-ink compact:border-r-0 compact:border-b">
        <div className="relative grow">
          <ProjectGraph active={active} onHover={setHovered} onSelect={selectProject} />
        </div>
        <ul className="flex flex-wrap gap-x-5.5 gap-y-1 border-t border-line px-4 py-2.5 text-sm text-muted *:flex *:items-center *:gap-2">
          <li>
            <span aria-hidden="true" className="size-3 rounded-full border-[1.5px] border-ink" />
            Field, larger with more projects
          </li>
          <li>
            <span aria-hidden="true" className="size-2.75 bg-ink" />
            Project
          </li>
        </ul>
      </div>
      <ul className="flex flex-col">
        {PROJECTS.map((p, i) => (
          <li key={p.id} className="flex grow flex-col border-b border-line last:border-b-0">
            <button
              data-active={i === active ? '' : undefined}
              className="flex min-h-[clamp(44px,5.4svh,54px)] w-full grow cursor-pointer items-center px-4 py-2 text-left leading-tight font-semibold focus-visible:-outline-offset-5 data-active:bg-ink data-active:text-white data-active:focus-visible:outline-white"
              type="button"
              aria-pressed={i === selected}
              onClick={() => selectProject(i)}
              onPointerMove={(e) => {
                if (e.pointerType === 'mouse') setHovered(i);
              }}
              onPointerLeave={() => setHovered(-1)}
              onFocus={() => {
                setHovered(-1);
                setFocused(i);
              }}
              onBlur={() => setFocused(-1)}
            >
              {p.title}
            </button>
            {/* Small screens show details under the chosen project instead of in the band. */}
            {i === selected && (
              <div className="hidden bg-ink pt-0.5 px-4 pb-4.5 text-white compact:block">
                <p>{p.summary}</p>
                <Facts project={p} />
                <Actions project={p} />
              </div>
            )}
          </li>
        ))}
      </ul>
      <div
        className="col-span-full grid min-h-37.5 grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)_auto] items-center gap-x-12 bg-ink px-7 py-6 text-white compact:hidden"
        aria-live="polite"
      >
        <h2 className="text-[clamp(26px,2.6vw,36px)] leading-[1.08] text-balance">{project.title}</h2>
        <div>
          <p className="text-lg leading-snug">{project.summary}</p>
          <Facts project={project} />
        </div>
        <Actions project={project} />
      </div>
    </div>
  );
}

function OtherRepos() {
  return (
    <section className="bg-tint" aria-labelledby="repos-h">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-[240px_minmax(0,1fr)] gap-x-10 gap-y-5 px-6 py-[clamp(40px,5vw,68px)] compact:grid-cols-1 phone:px-5">
        <h2 id="repos-h" className="text-[28px] leading-[1.1]">
          Also on our GitHub
        </h2>
        <ul className="border-t-2 border-ink">
          {OTHER_REPOS.map(({ title, summary, repo }) => (
            <li key={repo} className="border-b border-soft">
              <a className="group flex justify-between gap-5 py-4.5" href={repoUrl(repo)} {...ext(repoUrl(repo))}>
                <div>
                  <h3 className="text-[22px] leading-tight underline-offset-5 group-hover:underline">{title}</h3>
                  <p className="mt-1 text-copy">{summary}</p>
                </div>
                <svg aria-hidden="true" className="flex-none" width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M4 20 20 4M5 4h15v15" stroke="currentColor" strokeWidth="2" />
                </svg>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Projects() {
  return (
    <>
      <section id="projects" className="bg-tint" aria-labelledby="proj-h">
        <div className="mx-auto w-full max-w-7xl px-6 pt-6 pb-14 phone:px-5 phone:pb-10">
          <h1 id="proj-h" className="mb-2.5 text-section">
            What members are building.
          </h1>
          <p className="mb-5 max-w-[76ch] text-copy">
            {COUNT} projects for 2026–27, linked to the fields they draw on. Pick one to see what it does.
          </p>
          <Explorer />
        </div>
      </section>
      <ProjectBriefs />
      <OtherRepos />
    </>
  );
}
