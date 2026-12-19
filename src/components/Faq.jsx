import { FAQ } from '../config/content';

export function Faq() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-35" aria-labelledby="faq-h">
      <div className="flex flex-wrap gap-10">
        <h2 id="faq-h" className="flex-[1_1_340px] text-section">
          Questions people ask before joining.
        </h2>
        <div className="min-w-0 flex-[1.4_1_460px] border-t-2 border-ink">
          {FAQ.map((f) => (
            <details key={f.q} className="group border-b border-line">
              <summary className="flex cursor-pointer list-none justify-between gap-4 py-4.5 text-[19px] font-semibold [&::-webkit-details-marker]:hidden">
                {f.q}
                <span
                  className="shrink-0 group-open:rotate-45 motion-safe:transition-transform motion-safe:duration-200"
                  aria-hidden="true"
                >
                  +
                </span>
              </summary>
              {/* TODO answers are deliberately left visible until the club confirms them. */}
              <p className="-mt-2 mb-4.5 text-copy">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
