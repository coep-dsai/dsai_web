import { FAQ } from '../config/content';

export function Faq() {
  return (
    <section className="wrap sec faq" aria-labelledby="faq-h">
      <div className="faq__in">
        <h2 id="faq-h" className="h2">
          Questions people ask before joining.
        </h2>
        <div className="faq__list">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>
                {f.q}
                <span className="faq__mark" aria-hidden="true">
                  +
                </span>
              </summary>
              {/* TODO answers are deliberately left visible until the club confirms them. */}
              <p className={f.todo ? 'faq__todo' : undefined}>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
