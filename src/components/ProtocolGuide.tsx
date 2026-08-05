import {
  FOLDS,
  PROTOCOL_FOLDS,
  PROTOCOL_LABELS,
  type Protocol,
  type Sex,
} from '../lib/bodyfat';

const PROTOCOL_NOTES: Record<Protocol, string> = {
  jp3: 'O mais rápido. Três dobras bastam para acompanhamento de rotina, e são pontos diferentes para homens e mulheres.',
  jp7: 'Amostra sete regiões do corpo, do peitoral à coxa. Leva mais tempo de medição em troca de uma leitura mais distribuída.',
  dw: 'Clássico da literatura, concentra as quatro dobras no braço e no tronco. Não usa dobra de perna.',
};

const PROTOCOL_ORDER: Protocol[] = ['jp3', 'jp7', 'dw'];
const SEXES: { key: Sex; label: string }[] = [
  { key: 'male', label: 'Homens' },
  { key: 'female', label: 'Mulheres' },
];

function foldLabels(protocol: Protocol, sex: Sex): string {
  return PROTOCOL_FOLDS[protocol][sex]
    .map((key) => FOLDS.find((fold) => fold.key === key)?.label ?? key)
    .join(', ');
}

export function ProtocolGuide() {
  return (
    <section aria-labelledby="protocolos-title" className="mt-16">
      <h2
        id="protocolos-title"
        className="text-2xl font-bold text-onix"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        Protocolos de dobras cutâneas
      </h2>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink-500">
        Cada protocolo define quais dobras medir e qual equação de densidade corporal
        aplicar. Resultados de protocolos diferentes não são comparáveis entre si — ao
        acompanhar um aluno ao longo do tempo, mantenha sempre o mesmo.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {PROTOCOL_ORDER.map((protocol) => (
          <article
            key={protocol}
            className="rounded-xl border border-line-light bg-white p-5"
          >
            <h3
              className="text-base font-semibold text-onix"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {PROTOCOL_LABELS[protocol]}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-500">
              {PROTOCOL_NOTES[protocol]}
            </p>
            <dl className="mt-4 space-y-2">
              {SEXES.map((sex) => (
                <div key={sex.key}>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                    {sex.label}
                  </dt>
                  <dd className="text-sm text-onix">{foldLabels(protocol, sex.key)}</dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </div>

      <p className="mt-6 max-w-3xl text-sm leading-relaxed text-ink-500">
        A equação de cada protocolo devolve a densidade corporal. Para chegar ao
        percentual de gordura, essa densidade é convertida por uma segunda fórmula —
        Siri (1961), Brozek et al. (1963) ou Behnke (1942) — que você escolhe junto do
        protocolo.
      </p>
    </section>
  );
}
