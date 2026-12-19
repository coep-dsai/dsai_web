import { STATS } from '../config/content';

export function Stats() {
  return (
    <section className="mx-auto max-w-7xl px-6 pt-6" aria-label="The club in numbers">
      <dl className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] border-t-2 border-ink">
        {STATS.map((s) => (
          <div key={s.label} className="pt-5.5 pr-5">
            <dt className="font-display text-[56px] leading-none font-bold">{s.n}</dt>
            <dd className="mt-2 text-[15px] text-muted">{s.label}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
