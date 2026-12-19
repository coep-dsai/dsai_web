import { MISSION, VISION } from '../config/content';

function Points({ items }) {
  return (
    <ol className="text-copy [counter-reset:point]">
      {items.map((point) => (
        <li
          key={point}
          className="grid grid-cols-[40px_1fr] border-t border-line py-4 [counter-increment:point] before:font-mono before:text-[15px] before:leading-[1.8] before:font-semibold before:text-ink before:content-[counter(point,decimal-leading-zero)]"
        >
          {point}
        </li>
      ))}
    </ol>
  );
}

export function About() {
  return (
    <div
      className="mx-auto mt-[clamp(48px,7vw,100px)] grid max-w-7xl grid-cols-2 gap-[clamp(40px,6vw,88px)] px-6 pt-10 max-[801px]:grid-cols-1"
      id="about"
    >
      <section aria-labelledby="vision-h">
        <h2 className="mb-7 text-section" id="vision-h">
          Our Vision
        </h2>
        <Points items={VISION} />
      </section>
      <section aria-labelledby="mission-h">
        <h2 className="mb-7 text-section" id="mission-h">
          Our Mission
        </h2>
        <p className="mb-6 text-copy">{MISSION.intro}</p>
        <Points items={MISSION.objectives} />
      </section>
    </div>
  );
}
