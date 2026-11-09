import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useMemo, useState } from 'react';
import { Calculator, Save, ChevronRight } from 'lucide-react';
import {
  FOLDS,
  PROTOCOL_FOLDS,
  PROTOCOL_LABELS,
  FORMULA_WARNINGS,
  calculateAssessment,
  type Protocol,
  type Formula,
  type Sex,
  type AssessmentResult,
} from '../lib/bodyfat';
import { getBandColor, getBandLabel } from '../lib/classification';
import { seo, canonicalUrl } from '../lib/seo';
import { FAQ_ITEMS } from '../lib/faq';
import { Faq } from '../components/Faq';
import { ProtocolGuide } from '../components/ProtocolGuide';
import { Button } from '../components/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/Card';
import { BodyMap } from '../components/BodyMap';
import { WeightRangeBar } from '../components/WeightRangeBar';
import { Disclaimer } from '../components/Disclaimer';
import { LoginGate } from '../components/LoginGate';
import { useAuth } from '../hooks/useAuth';

export const Route = createFileRoute('/')({
  head: () => seo({ path: '/' }),
  component: Home,
});

const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Dobra — Calculadora de Dobras Cutâneas',
  url: canonicalUrl('/'),
  applicationCategory: 'HealthApplication',
  operatingSystem: 'Web',
  inLanguage: 'pt-BR',
  isAccessibleForFree: true,
  description:
    'Calculadora de dobras cutâneas para estimar o percentual de gordura corporal pelos protocolos Jackson/Pollock 3 e 7 dobras e Durnin/Womersley.',
  audience: {
    '@type': 'Audience',
    audienceType: 'Profissionais de educação física e nutricionistas',
  },
  featureList: [
    'Protocolo Jackson/Pollock 3 dobras',
    'Protocolo Jackson/Pollock 7 dobras',
    'Protocolo Durnin/Womersley 4 dobras',
    'Conversão de densidade por Siri, Brozek e Behnke',
    'Classificação do percentual de gordura por faixa',
  ],
};

// Derivado de FAQ_ITEMS, que também alimenta a seção visível: o Google exige
// que o FAQPage corresponda ao conteúdo renderizado na página.
const FAQ_STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ_ITEMS.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: { '@type': 'Answer', text: item.answer },
  })),
};

const parseNum = (value: string): number => {
  const n = parseFloat(value);
  return isNaN(n) ? 0 : n;
};

function ResultCard({ result }: { result: AssessmentResult }) {
  const band = result.classification;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5" />
          Resultado
        </CardTitle>
        <CardDescription>Estimativa de composição corporal</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-deep rounded-xl p-6 text-center">
          <p className="text-xs font-semibold text-ink-300 uppercase tracking-widest mb-1">
            Percentual de gordura
          </p>
          <p
            className="text-5xl font-bold text-mint"
            style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
          >
            {result.bodyFat.toFixed(1)}%
          </p>
          <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
            style={{ backgroundColor: `${getBandColor(band)}20`, color: getBandColor(band) }}>
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: getBandColor(band) }} />
            {getBandLabel(band)}
          </div>
        </div>

        <WeightRangeBar heightCm={result.height} weightKg={result.weight} />

        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { label: 'Massa gorda', value: `${result.fatMass.toFixed(1)} kg` },
            { label: 'Massa magra', value: `${result.leanMass.toFixed(1)} kg` },
            { label: 'IMC', value: result.bmi.toFixed(1) },
            { label: 'Soma de dobras', value: `${result.sumFolds.toFixed(1)} mm` },
          ].map((metric) => (
            <div key={metric.label} className="flex items-center justify-between p-3 bg-paper rounded-xl">
              <span className="text-sm text-ink-400">{metric.label}</span>
              <span className="text-sm font-bold text-onix" style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}>
                {metric.value}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showGate, setShowGate] = useState(false);

  const [sex, setSex] = useState<Sex>('male');
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [protocol, setProtocol] = useState<Protocol>('jp3');
  const [formula, setFormula] = useState<Formula>('siri');
  const [folds, setFolds] = useState<Record<string, string>>({});

  const requiredFolds = PROTOCOL_FOLDS[protocol][sex];

  const result = useMemo<AssessmentResult | null>(() => {
    const numericFolds: Record<string, number> = {};
    for (const key of requiredFolds) {
      const value = parseNum(folds[key] ?? '');
      if (value <= 0) return null;
      numericFolds[key] = value;
    }
    const ageNum = parseNum(age);
    const weightNum = parseNum(weight);
    const heightNum = parseNum(height);
    if (ageNum <= 0 || weightNum <= 0 || heightNum <= 0) return null;
    try {
      return calculateAssessment({
        sex,
        age: ageNum,
        weight: weightNum,
        height: heightNum,
        protocol,
        formula,
        folds: numericFolds,
      });
    } catch {
      return null;
    }
  }, [sex, age, weight, height, protocol, formula, requiredFolds, folds]);

  const handleSaveClick = () => {
    if (!result) return;
    if (user) {
      navigate({ to: '/avaliacao/nova' });
    } else {
      setShowGate(true);
    }
  };

  const warning = FORMULA_WARNINGS[formula];

  return (
    <div className="min-h-screen bg-ivory">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_STRUCTURED_DATA) }}
      />
      <header className="border-b border-line-light bg-white/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center justify-between">
            <div className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-primary" />
              <span className="text-xl font-bold text-primary" style={{ fontFamily: 'var(--font-display)' }}>Dobra</span>
            </div>
            <div className="flex items-center gap-3">
              {user ? (
                <Link to="/dashboard">
                  <Button size="sm">
                    Painel
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <Link to="/login">
                  <Button size="sm" variant="outline">
                    Entrar
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-onix sm:text-4xl" style={{ fontFamily: 'var(--font-display)' }}>
            Calculadora de <span className="text-primary">Dobras Cutâneas</span>
          </h1>
          <p className="mt-3 text-base text-ink-400 max-w-xl mx-auto">
            Estime o percentual de gordura corporal usando protocolos cientificamente
            validados. Para profissionais de educação física.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-6">
            {/* Sexo */}
            <Card>
              <CardHeader>
                <CardTitle>Dados do avaliado</CardTitle>
                <CardDescription>Sexo, idade, peso e altura</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {(['male', 'female'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => { setSex(s); setFolds({}); }}
                      className={`h-12 rounded-xl font-semibold text-sm transition-all duration-200 border-2 ${
                        sex === s
                          ? 'bg-primary text-white border-primary'
                          : 'bg-white text-ink-500 border-line-light hover:border-sea'
                      }`}
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {s === 'male' ? 'Homem' : 'Mulher'}
                    </button>
                  ))}
                </div>
                <div className="grid gap-4 grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-ink-500 uppercase tracking-wider mb-1.5">Idade</label>
                    <div className="relative">
                      <input
                        type="number"
                        inputMode="numeric"
                        min={5}
                        max={100}
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        className="h-11 w-full rounded-xl border border-line-light bg-white px-3 pr-8 text-right text-onix text-lg focus:outline-none focus:ring-2 focus:ring-sea focus:border-transparent"
                        style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
                        placeholder="0"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink-300 pointer-events-none">anos</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink-500 uppercase tracking-wider mb-1.5">Peso</label>
                    <div className="relative">
                      <input
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="0.1"
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        className="h-11 w-full rounded-xl border border-line-light bg-white px-3 pr-8 text-right text-onix text-lg focus:outline-none focus:ring-2 focus:ring-sea focus:border-transparent"
                        style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
                        placeholder="0.0"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink-300 pointer-events-none">kg</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink-500 uppercase tracking-wider mb-1.5">Altura</label>
                    <div className="relative">
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        value={height}
                        onChange={(e) => setHeight(e.target.value)}
                        className="h-11 w-full rounded-xl border border-line-light bg-white px-3 pr-8 text-right text-onix text-lg focus:outline-none focus:ring-2 focus:ring-sea focus:border-transparent"
                        style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
                        placeholder="0"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink-300 pointer-events-none">cm</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Protocolo e fórmula */}
            <Card>
              <CardHeader>
                <CardTitle>Protocolo e fórmula</CardTitle>
                <CardDescription>Escolha o método de cálculo</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-ink-500 uppercase tracking-wider mb-2">Densidade</label>
                  <div className="space-y-2">
                    {([
                      { value: 'jp3' as Protocol, label: PROTOCOL_LABELS.jp3, folds: '3 dobras', desc: 'Rápido' },
                      { value: 'jp7' as Protocol, label: PROTOCOL_LABELS.jp7, folds: '7 dobras', desc: 'Preciso' },
                      { value: 'dw' as Protocol, label: PROTOCOL_LABELS.dw, folds: '4 dobras', desc: 'Clássico' },
                    ]).map((p) => (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => { setProtocol(p.value); setFolds({}); }}
                        className={`w-full p-3 rounded-xl border-2 text-left transition-all duration-200 ${
                          protocol === p.value
                            ? 'border-primary bg-primary/5'
                            : 'border-line-light bg-white hover:border-sea'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-semibold text-onix text-sm" style={{ fontFamily: 'var(--font-display)' }}>{p.label}</p>
                            <p className="text-xs text-ink-400">{p.desc}</p>
                          </div>
                          <span className="text-xs font-bold text-primary" style={{ fontFamily: 'var(--font-mono)' }}>{p.folds}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-500 uppercase tracking-wider mb-2">Conversão</label>
                  <div className="grid grid-cols-3 gap-2">
                    {([
                      { value: 'siri' as Formula, label: 'Siri', year: '1961' },
                      { value: 'brozek' as Formula, label: 'Brozek', year: '1963' },
                      { value: 'behnke' as Formula, label: 'Behnke', year: '1942' },
                    ]).map((f) => (
                      <button
                        key={f.value}
                        type="button"
                        onClick={() => setFormula(f.value)}
                        className={`p-3 rounded-xl border-2 text-center transition-all duration-200 ${
                          formula === f.value
                            ? 'border-primary bg-primary/5'
                            : 'border-line-light bg-white hover:border-sea'
                        }`}
                      >
                        <p className="font-semibold text-onix text-sm" style={{ fontFamily: 'var(--font-display)' }}>{f.label}</p>
                        <p className="text-xs text-ink-300" style={{ fontFamily: 'var(--font-mono)' }}>({f.year})</p>
                      </button>
                    ))}
                  </div>
                </div>
                {warning && (
                  <div className="p-3 bg-band-over/10 border border-band-over/30 text-band-over text-sm rounded-xl">
                    {warning}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            {/* Body Map + Dobras */}
            <Card>
              <CardHeader>
                <CardTitle>Dobras cutâneas</CardTitle>
                <CardDescription>
                  {requiredFolds.length} dobras — {PROTOCOL_LABELS[protocol]}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <BodyMap
                  sex={sex}
                  protocol={protocol}
                  values={folds}
                  mode="input"
                  filter="formula"
                />
                {requiredFolds.map((key) => {
                  const fold = FOLDS.find(f => f.key === key);
                  if (!fold) return null;
                  const val = folds[key] ?? '';
                  return (
                    <div key={key} className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full flex-shrink-0 ${
                        val !== '' && parseFloat(val) > 0 ? 'bg-primary' : 'bg-ink-300'
                      }`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-onix">{fold.label}</p>
                        <p className="text-xs text-ink-400 uppercase tracking-wider">{fold.description}</p>
                      </div>
                      <input
                        type="number"
                        inputMode="decimal"
                        step="0.5"
                        min={0}
                        value={val}
                        onChange={(e) => setFolds(prev => ({ ...prev, [key]: e.target.value }))}
                        className="w-24 h-11 rounded-xl border border-line-light bg-white text-center text-lg text-onix focus:outline-none focus:ring-2 focus:ring-sea focus:border-transparent"
                        style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
                        placeholder="0.0"
                      />
                      <span className="text-xs text-ink-300" style={{ fontFamily: 'var(--font-mono)' }}>mm</span>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {result ? (
              <>
                <ResultCard result={result} />
                <Disclaimer />
                <Button
                  onClick={handleSaveClick}
                  className="w-full"
                  size="lg"
                >
                  <Save className="mr-2 h-4 w-4" />
                  {user ? 'Salvar no painel' : 'Criar conta e salvar'}
                </Button>
              </>
            ) : (
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-center gap-2 py-8 text-ink-400">
                    <Calculator className="h-5 w-5" />
                    <p className="text-sm">Preencha as dobras e medidas para ver o resultado</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        <ProtocolGuide />
        <Faq />
      </main>

      <footer className="border-t border-line-light mt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-ink-400">
            <div className="flex items-center gap-2">
              <Calculator className="h-4 w-4 text-primary" />
              <span className="font-medium text-onix">Dobra</span>
              <span>Avaliação Corporal por Dobras Cutâneas</span>
            </div>
            <p>Para profissionais de educação física</p>
          </div>
        </div>
      </footer>

      <LoginGate open={showGate} onClose={() => setShowGate(false)} />
    </div>
  );
}
