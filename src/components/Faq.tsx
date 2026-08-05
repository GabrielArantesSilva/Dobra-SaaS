import { FAQ_ITEMS } from '../lib/faq';

export function Faq() {
  return (
    <section aria-labelledby="faq-title" className="mt-16">
      <h2
        id="faq-title"
        className="text-2xl font-bold text-onix"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        Perguntas frequentes
      </h2>

      <dl className="mt-6 space-y-6">
        {FAQ_ITEMS.map((item) => (
          <div
            key={item.question}
            className="rounded-xl border border-line-light bg-white p-5"
          >
            <dt
              className="text-base font-semibold text-onix"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {item.question}
            </dt>
            <dd className="mt-2 text-sm leading-relaxed text-ink-500">{item.answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
