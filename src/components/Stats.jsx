
import { STATS } from '../config/content';

export function Stats() {
  return (
    <section
      className="mx-auto max-w-7xl px-6 pt-6 phone:px-5"
      aria-label="The club in numbers"
    >
      <dl className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] border-t-2 border-ink">
        {STATS.map((s, index) => (
          <div
            key={s.label}
            className="group border-b border-line py-7 pr-5 motion-safe:transition-transform motion-safe:duration-300 motion-safe:hover:-translate-y-1"
          >
            <dt className="flex items-start justify-between gap-3">
              <span className="font-display text-[clamp(48px,5vw,64px)] leading-none font-bold tracking-tight tabular-nums">
                {s.n}
              </span>

              <span className="pt-2 font-mono text-xs text-muted">
                0{index + 1}
              </span>
            </dt>

            <dd className="mt-3 max-w-[220px] text-[15px] leading-relaxed text-muted">
              {s.label}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
