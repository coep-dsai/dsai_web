import { STATS } from '../config/content';

export function Stats() {
  return (
    <section className="wrap stats" aria-label="The club in numbers">
      <dl>
        {STATS.map((s) => (
          <div key={s.label}>
            <dt>{s.n}</dt>
            <dd>{s.label}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
