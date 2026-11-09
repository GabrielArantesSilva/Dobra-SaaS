import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ChevronRight, ChevronLeft, Plus } from 'lucide-react';
import { getClients, createAssessment } from '../../../lib/data';
import { Toast } from '../../../components/Toast';
import {
  FOLDS,
  PROTOCOL_FOLDS,
  PROTOCOL_LABELS,
  FORMULA_LABELS,
  SEX_LABELS,
  FORMULA_WARNINGS,
  calculateAssessment,
  type Protocol,
  type Formula,
  type Sex,
  type AssessmentResult,
} from '../../../lib/bodyfat';
import { getBandColor, getBandLabel } from '../../../lib/classification';
import { Button } from '../../../components/Button';
import { BodyMap } from '../../../components/BodyMap';
import { WeightRangeBar } from '../../../components/WeightRangeBar';

export const Route = createFileRoute('/_protected/avaliacao/nova')({
  component: NovaAvaliacaoPage,
  validateSearch: (search: Record<string, unknown>): { reset?: boolean; clientId?: string } => ({
    reset: search.reset === true || search.reset === 'true' ? true : undefined,
    clientId: typeof search.clientId === 'string' && search.clientId ? search.clientId : undefined,
  }),
});

const parseNum = (value: string): number => {
  const n = parseFloat(value);
  return isNaN(n) ? 0 : n;
};

const STEP_LABELS = ['Quem vamos medir?', 'Dados do avaliado', 'Protocolo', 'Dobras'];

function NovaAvaliacaoPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { reset: shouldReset, clientId: preselectedClientId } = Route.useSearch();

  const [step, setStep] = useState(0);
  const [clientId, setClientId] = useState(preselectedClientId ?? '');
  const [sex, setSex] = useState<Sex>('male');
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [protocol, setProtocol] = useState<Protocol>('jp3');
  const [formula, setFormula] = useState<Formula>('siri');
  const [folds, setFolds] = useState<Record<string, string>>({});
  const [activeFold, setActiveFold] = useState<string | null>(null);
  const [filter, setFilter] = useState<'formula' | 'all' | 'trunk' | 'arms' | 'legs'>('formula');
  const [activeView, setActiveView] = useState<'front' | 'back'>('front');

  // Reseta o stepper ao navegar com ?reset=true
  if (shouldReset && step !== 0) {
    setStep(0);
    setClientId('');
    setSex('male');
    setAge('');
    setWeight('');
    setHeight('');
    setProtocol('jp3');
    setFormula('siri');
    setFolds({});
    setActiveFold(null);
    setFilter('formula');
    setActiveView('front');
    navigate({ search: undefined, replace: true });
  }

  const { data: clientsResponse } = useQuery({
    queryKey: ['clients'],
    queryFn: getClients,
  });
  const clients = clientsResponse?.data ?? [];

  const saveMutation = useMutation({
    mutationFn: ({ clientId, input }: { clientId: string; input: Parameters<typeof createAssessment>[1] }) =>
      createAssessment(clientId, input),
    onSuccess: (res, vars) => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      queryClient.invalidateQueries({ queryKey: ['recent-assessments'] });
      if (res.data) {
        navigate({ to: `/clientes/${vars.clientId}`, search: { saved: true } });
      }
    },
  });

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

  const handleClientSelect = (id: string) => {
    setClientId(id);
    const client = clients.find(c => c.id === id);
    if (client) {
      setSex(client.sex);
      if (client.birth_date) {
        const birth = new Date(client.birth_date);
        const diff = Date.now() - birth.getTime();
        setAge(String(Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000))));
      }
    }
    setStep(1);
  };

  const handleFoldClick = (key: string) => {
    if (key.startsWith('__filter:')) {
      setFilter(key.replace('__filter:', '') as typeof filter);
      return;
    }
    setActiveFold(key);
    // Auto-switch view
    const fold = FOLDS.find(f => f.key === key);
    if (fold) setActiveView(fold.view);
    // Focus input
    const el = document.getElementById(`fold-input-${key}`);
    if (el) el.focus();
  };

  const handleSave = () => {
    if (!result || !clientId) return;

    const numericFolds: Record<string, number> = {};
    for (const fold of FOLDS) {
      numericFolds[fold.key] = parseNum(folds[fold.key] ?? '');
    }
    saveMutation.mutate({
      clientId,
      input: {
        sex,
        age: parseNum(age),
        weight: parseNum(weight),
        height: parseNum(height),
        protocol,
        formula,
        folds: numericFolds,
      },
    });
  };

  const canAdvance = () => {
    if (step === 0) return clientId !== '';
    if (step === 1) return parseNum(age) > 0 && parseNum(weight) > 0 && parseNum(height) > 0;
    if (step === 2) return true;
    return result !== null;
  };

  const contextLabel = useMemo(() => {
    const c = clients.find(cl => cl.id === clientId);
    return c ? `Avaliação de ${c.name}` : '';
  }, [clientId, clients]);

  return (
    <div className="min-h-[calc(100vh-8rem)] flex flex-col">
      {/* Context bar */}
      {step > 0 && contextLabel && (
        <div className="mb-4 px-1">
          <span className="text-xs font-semibold text-ink-400 uppercase tracking-wider">
            {contextLabel}
          </span>
        </div>
      )}

      {/* Progress bar */}
      <div className="mb-8">
        <div className="flex items-center gap-1 mb-2">
          {STEP_LABELS.map((label, i) => (
            <div
              key={label}
              className="flex-1 h-1.5 rounded-full transition-all duration-450"
              style={{
                backgroundColor: i <= step ? '#0C7E54' : '#DEE0D0',
              }}
            />
          ))}
        </div>
        <div className="hidden sm:flex justify-between">
          {STEP_LABELS.map((label, i) => (
            <span
              key={label}
              className={`text-xs font-semibold transition-colors duration-200 ${
                i === step ? 'text-primary' : i < step ? 'text-ink-400' : 'text-ink-300'
              }`}
            >
              {label}
            </span>
          ))}
        </div>
      </div>

      {/* Step content */}
      <div className="flex-1">
        {/* STEP 0 — Quem vamos medir? */}
        {step === 0 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-onix" style={{ fontFamily: 'var(--font-display)' }}>
                Quem vamos medir?
              </h2>
              <p className="text-sm text-ink-400 mt-1">Escolha um aluno para a avaliação</p>
            </div>

            {/* Lista de alunos existentes */}
            {clients.length > 0 && (
              <div className="space-y-2">
                {clients.map((client) => {
                  return (
                    <button
                      key={client.id}
                      type="button"
                      onClick={() => handleClientSelect(client.id)}
                      className="w-full flex items-center gap-4 p-4 rounded-xl border border-line-light bg-white hover:border-sea hover:shadow-[0_8px_24px_-12px_rgba(12,126,84,0.15)] transition-all duration-200 text-left"
                    >
                      <div className="h-11 w-11 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <span className="text-primary font-bold" style={{ fontFamily: 'var(--font-mono)' }}>
                          {client.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-onix truncate">{client.name}</p>
                        <p className="text-xs text-ink-400">
                          {client.email || SEX_LABELS[client.sex]}
                        </p>
                      </div>
                      <ChevronRight className="h-5 w-5 text-ink-300 flex-shrink-0" />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Link para criar novo aluno */}
            <Link
              to="/clientes"
              className="flex items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-line-light text-ink-400 hover:border-primary hover:text-primary transition-all duration-200"
            >
              <Plus className="h-4 w-4" />
              <span className="text-sm font-semibold">Criar novo aluno</span>
            </Link>
          </div>
        )}

        {/* STEP 1 — Dados do avaliado */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-onix" style={{ fontFamily: 'var(--font-display)' }}>
                Dados do avaliado
              </h2>
              <p className="text-sm text-ink-400 mt-1">Informações básicas para o cálculo</p>
            </div>

            {/* Sexo como dois botões grandes */}
            <div>
              <label className="block text-xs font-semibold text-ink-500 uppercase tracking-wider mb-2">
                Sexo
              </label>
              <div className="grid grid-cols-2 gap-3">
                {(['male', 'female'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => { setSex(s); setFolds({}); }}
                    className={`h-14 rounded-xl font-semibold text-base transition-all duration-200 border-2 ${
                      sex === s
                        ? 'bg-primary text-white border-primary shadow-[0_8px_24px_-12px_rgba(12,126,84,0.35)]'
                        : 'bg-white text-ink-500 border-line-light hover:border-sea'
                    }`}
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {SEX_LABELS[s]}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 grid-cols-3 max-w-sm">
              <div>
                <label className="block text-xs font-semibold text-ink-500 uppercase tracking-wider mb-1.5">
                  Idade
                </label>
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
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink-300 pointer-events-none">
                    anos
                  </span>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-500 uppercase tracking-wider mb-1.5">
                  Peso
                </label>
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
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink-300 pointer-events-none">
                    kg
                  </span>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-500 uppercase tracking-wider mb-1.5">
                  Altura
                </label>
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
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink-300 pointer-events-none">
                    cm
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2 — Protocolo e fórmula */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-onix" style={{ fontFamily: 'var(--font-display)' }}>
                Protocolo e fórmula
              </h2>
              <p className="text-sm text-ink-400 mt-1">Escolha o método de cálculo</p>
            </div>

            {/* Protocolo — cards empilhados */}
            <div>
              <label className="block text-xs font-semibold text-ink-500 uppercase tracking-wider mb-2">
                Densidade
              </label>
              <div className="space-y-2">
                {([
                  { value: 'jp3' as Protocol, label: PROTOCOL_LABELS.jp3, folds: '3 dobras', desc: 'Rápido — academia' },
                  { value: 'jp7' as Protocol, label: PROTOCOL_LABELS.jp7, folds: '7 dobras', desc: 'Mais preciso' },
                  { value: 'dw' as Protocol, label: PROTOCOL_LABELS.dw, folds: '4 dobras', desc: 'Alternativa clássica' },
                ]).map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => { setProtocol(p.value); setFolds({}); }}
                    className={`w-full p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                      protocol === p.value
                        ? 'border-primary bg-primary/5 shadow-[0_8px_24px_-12px_rgba(12,126,84,0.15)]'
                        : 'border-line-light bg-white hover:border-sea'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-onix" style={{ fontFamily: 'var(--font-display)' }}>{p.label}</p>
                        <p className="text-xs text-ink-400 mt-0.5">{p.desc}</p>
                      </div>
                      <span className="text-xs font-bold text-primary tabular-nums" style={{ fontFamily: 'var(--font-mono)' }}>
                        {p.folds}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Fórmula — segmentos */}
            <div>
              <label className="block text-xs font-semibold text-ink-500 uppercase tracking-wider mb-2">
                Conversão
              </label>
              <div className="grid grid-cols-3 gap-2">
                {([
                  { value: 'siri' as Formula, label: 'Siri', note: '(1961)', verified: true },
                  { value: 'brozek' as Formula, label: 'Brozek', note: '(1963)', verified: true },
                  { value: 'behnke' as Formula, label: 'Behnke', note: 'não verificada', verified: false },
                ]).map((f) => (
                  <button
                    key={f.value}
                    type="button"
                    onClick={() => setFormula(f.value)}
                    className={`h-11 rounded-xl border-2 text-center transition-all duration-200 ${
                      formula === f.value
                        ? 'border-primary bg-primary/5'
                        : 'border-line-light bg-white hover:border-sea'
                    }`}
                  >
                    <p className="font-semibold text-onix text-sm" style={{ fontFamily: 'var(--font-display)' }}>{f.label}</p>
                    <p
                      className={`text-xs mt-0.5 ${f.verified ? 'text-ink-300' : 'text-band-over font-semibold'}`}
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      {f.note} <span className="absolute -top-2 -right-2 rounded-full bg-band-over/30 text-xs text-band-over font-medium">não verificado</span>
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Aviso Behnke */}
            {FORMULA_WARNINGS[formula] && (
              <div className="p-3 bg-band-over/10 border border-band-over/30 text-band-over text-sm rounded-xl">
                {FORMULA_WARNINGS[formula]}
              </div>
            )}
          </div>
        )}

        {/* STEP 3 — Dobras */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-onix" style={{ fontFamily: 'var(--font-display)' }}>
                Medir as dobras
              </h2>
              <p className="text-sm text-ink-400 mt-1">
                {requiredFolds.length} dobras — {PROTOCOL_LABELS[protocol]}
              </p>
            </div>

            {/* Body Map */}
            <BodyMap
              sex={sex}
              protocol={protocol}
              values={folds}
              activeFold={activeFold}
              onFoldClick={handleFoldClick}
              mode="input"
              filter={filter}
              activeView={activeView}
              onViewChange={setActiveView}
            />

            {/* Inputs das dobras */}
            <div className="space-y-2">
              {requiredFolds.map((key) => {
                const fold = FOLDS.find(f => f.key === key);
                if (!fold) return null;
                const val = folds[key] ?? '';
                const isActive = activeFold === key;

                return (
                  <div
                    key={key}
                    className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${
                      isActive ? 'bg-primary/5 border border-primary/20' : 'bg-white border border-line-light'
                    }`}
                    onClick={() => setActiveFold(key)}
                  >
                    {/* Status dot */}
                    <div className={`w-3 h-3 rounded-full flex-shrink-0 ${
                      val !== '' && parseFloat(val) > 0 ? 'bg-primary' : 'bg-ink-300'
                    }`} />

                    {/* Label + description */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-onix">{fold.label}</p>
                      <p className="text-xs text-ink-400 uppercase tracking-wider">{fold.description}</p>
                    </div>

                    {/* Stepper controls */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        const current = parseFloat(val) || 0;
                        const next = Math.max(0, current - 0.5);
                        setFolds(prev => ({ ...prev, [key]: String(next) }));
                      }}
                      className="w-11 h-11 rounded-xl border border-line-light bg-paper flex items-center justify-center text-ink-500 hover:bg-ivory transition-colors active:scale-95 text-lg"
                    >
                      −
                    </button>

                    {/* Number input */}
                    <input
                      id={`fold-input-${key}`}
                      type="number"
                      inputMode="decimal"
                      step="0.5"
                      min={0}
                      value={val}
                      onChange={(e) => setFolds(prev => ({ ...prev, [key]: e.target.value }))}
                      onFocus={() => setActiveFold(key)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const currentIdx = requiredFolds.indexOf(key);
                          const nextIdx = (currentIdx + 1) % requiredFolds.length;
                          const nextKey = requiredFolds[nextIdx];
                          const nextEl = document.getElementById(`fold-input-${nextKey}`);
                          if (nextEl) nextEl.focus();
                        }
                      }}
                      className="w-20 h-11 rounded-xl border border-line-light bg-white text-center text-lg text-onix focus:outline-none focus:ring-2 focus:ring-sea focus:border-transparent"
                      style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
                    />

                    <span className="text-xs text-ink-400 w-6" style={{ fontFamily: 'var(--font-mono)' }}>mm</span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        const current = parseFloat(val) || 0;
                        setFolds(prev => ({ ...prev, [key]: String(current + 0.5) }));
                      }}
                      className="w-11 h-11 rounded-xl border border-line-light bg-paper flex items-center justify-center text-ink-500 hover:bg-ivory transition-colors active:scale-95 text-lg"
                    >
                      +
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Dobras extras (recolhível) */}
            <details className="border border-dashed border-line-light rounded-xl">
              <summary className="p-4 text-sm font-semibold text-ink-400 cursor-pointer hover:text-onix transition-colors">
                Registrar dobras extras (não entram no cálculo)
              </summary>
              <div className="px-4 pb-4 space-y-2">
                {FOLDS.filter(f => !requiredFolds.includes(f.key)).map((fold) => {
                  const val = folds[fold.key] ?? '';
                  return (
                    <div key={fold.key} className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full bg-ink-300 flex-shrink-0" />
                      <span className="flex-1 text-sm text-ink-400">{fold.label}</span>
                      <input
                        type="number"
                        inputMode="decimal"
                        step="0.5"
                        min={0}
                        value={val}
                        onChange={(e) => setFolds(prev => ({ ...prev, [fold.key]: e.target.value }))}
                        className="w-20 h-11 rounded-xl border border-line-light bg-white text-center text-sm text-ink-400 focus:outline-none focus:ring-2 focus:ring-sea focus:border-transparent"
                        style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
                      />
                      <span className="text-xs text-ink-300" style={{ fontFamily: 'var(--font-mono)' }}>mm</span>
                    </div>
                  );
                })}
              </div>
            </details>
          </div>
        )}

        {/* STEP 4 — Resultado */}
        {step === 4 && result && (
          <div className="space-y-6">
            <div className="bg-deep rounded-2xl p-6 sm:p-8 text-center">
              {/* %G gigante */}
              <p className="text-xs font-semibold text-ink-300 uppercase tracking-widest mb-2">
                Percentual de gordura
              </p>
              <p
                className="text-5xl sm:text-7xl font-bold text-mint"
                style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
              >
                {result.bodyFat.toFixed(1)}%
              </p>

              {/* Badge da faixa */}
              <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full"
                style={{ backgroundColor: `${getBandColor(result.classification)}20` }}>
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: getBandColor(result.classification) }} />
                <span className="text-sm font-semibold" style={{ color: getBandColor(result.classification) }}>
                  {getBandLabel(result.classification)}
                </span>
              </div>

              {/* Barra de faixas segmentada */}
              <div className="mt-6 relative h-3 rounded-full overflow-hidden flex">
                <div className="bg-band-low h-full" style={{ width: '15%' }} />
                <div className="bg-band-ideal h-full" style={{ width: '40%' }} />
                <div className="bg-band-over h-full" style={{ width: '20%' }} />
                <div className="bg-band-high h-full" style={{ width: '25%' }} />
              </div>
              <div className="flex justify-between mt-1 text-[10px] text-ink-300" style={{ fontFamily: 'var(--font-mono)' }}>
                <span>Baixo</span>
                <span>Ideal</span>
                <span>Sobrepeso</span>
                <span>Elevado</span>
              </div>
            </div>

            <WeightRangeBar heightCm={result.height} weightKg={result.weight} />

            {/* Métricas */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Massa gorda', value: `${result.fatMass.toFixed(1)} kg` },
                { label: 'Massa magra', value: `${result.leanMass.toFixed(1)} kg` },
                { label: 'IMC', value: result.bmi.toFixed(1) },
                { label: 'Soma das dobras', value: `${result.sumFolds.toFixed(1)} mm` },
              ].map((m) => (
                <div key={m.label} className="p-4 bg-white rounded-xl border border-line-light">
                  <p className="text-xs text-ink-400">{m.label}</p>
                  <p className="text-lg font-bold text-onix mt-1" style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}>
                    {m.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Memória de cálculo */}
            <div className="p-4 bg-paper rounded-xl">
              <p className="text-xs font-semibold text-ink-400 uppercase tracking-wider mb-2">Memória de cálculo</p>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
                <dt className="text-ink-400">Densidade</dt>
                <dd className="text-onix text-right" style={{ fontFamily: 'var(--font-mono)' }}>{result.density.toFixed(4)}</dd>
                <dt className="text-ink-400">Σ dobras</dt>
                <dd className="text-onix text-right" style={{ fontFamily: 'var(--font-mono)' }}>{result.sumFolds.toFixed(1)} mm</dd>
                <dt className="text-ink-400">Protocolo</dt>
                <dd className="text-onix text-right">{PROTOCOL_LABELS[result.protocol]}</dd>
                <dt className="text-ink-400">Fórmula</dt>
                <dd className="text-onix text-right">{FORMULA_LABELS[result.formula]}</dd>
              </dl>
            </div>

            {/* Disclaimer */}
            <p className="text-xs text-ink-300 text-center leading-relaxed">
              Dobras cutâneas têm margem de ±3 a 5 pontos percentuais, sensível à técnica e ao avaliador.
              Use para tendência, não para diagnóstico.
            </p>
          </div>
        )}
      </div>

      {/* CTA fixo no rodapé (mobile) */}
      <div className="sticky bottom-0 bg-ivory/95 backdrop-blur-sm border-t border-line-light py-4 mt-4"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 16px)' }}>
        <div className="flex gap-3">
          {step > 0 && step < 4 && (
            <Button
              variant="ghost"
              onClick={() => setStep(s => s - 1)}
              className="flex-shrink-0"
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Voltar
            </Button>
          )}
          <Button
            className="flex-1"
            size="lg"
            disabled={!canAdvance()}
            onClick={() => {
              if (step < 4) setStep(s => s + 1);
              else handleSave();
            }}
            loading={step === 4 && saveMutation.isPending}
          >
            {step === 0 && 'Avançar'}
            {step === 1 && 'Avançar'}
            {step === 2 && 'Avançar'}
            {step === 3 && 'Calcular'}
            {step === 4 && 'Salvar avaliação'}
            {step < 4 && <ChevronRight className="h-4 w-4 ml-1" />}
          </Button>
        </div>
      </div>

      {/* Error */}
      {saveMutation.isError && (
        <Toast
          message="Erro ao salvar. Verifique sua conexão e tente novamente."
          variant="error"
          onClose={() => saveMutation.reset()}
          duration={4000}
        />
      )}
    </div>
  );
}
