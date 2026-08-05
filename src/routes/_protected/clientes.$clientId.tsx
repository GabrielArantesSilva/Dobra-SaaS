import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useState, useCallback } from 'react';
import { ArrowLeft, Plus, Calendar, Mail, Phone, User } from 'lucide-react';
import { getClient, getAssessmentsByClient } from '../../lib/data';
import { PROTOCOL_LABELS, FORMULA_LABELS, SEX_LABELS, FOLDS } from '../../lib/bodyfat';
import { getBandColor, getBandLabel } from '../../lib/classification';
import { Button } from '../../components/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/Card';
import { BodyMap } from '../../components/BodyMap';
import { EvolutionChart } from '../../components/EvolutionChart';
import { Toast, hasToastBeenSeen, markToastAsSeen } from '../../components/Toast';

export const Route = createFileRoute('/_protected/clientes/$clientId')({
  component: ClienteDetailPage,
  validateSearch: (search: Record<string, unknown>): { saved?: boolean } => ({
    saved: search.saved === true || search.saved === 'true' ? true : undefined,
  }),
});

function ClienteDetailPage() {
  const { clientId } = Route.useParams();
  const { saved } = Route.useSearch();
  const navigate = useNavigate();
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<string | null>(null);
  const [showToast, setShowToast] = useState(
    saved && !hasToastBeenSeen(`saved_${clientId}`)
  );

  const clearSaved = useCallback(() => {
    setShowToast(false);
    markToastAsSeen(`saved_${clientId}`);
    navigate({ search: undefined, replace: true });
  }, [navigate, clientId]);

  const { data: clientResponse, isLoading: loadingClient } = useQuery({
    queryKey: ['client', clientId],
    queryFn: () => getClient(clientId),
  });

  const { data: assessmentsResponse } = useQuery({
    queryKey: ['assessments', clientId],
    queryFn: () => getAssessmentsByClient(clientId),
  });

  if (loadingClient) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  const client = clientResponse?.data;

  if (!client) {
    return (
      <div className="py-20 text-center">
        <p className="text-ink-400">Aluno não encontrado</p>
        <Link to="/clientes" className="mt-4 inline-block">
          <Button variant="outline">Voltar para alunos</Button>
        </Link>
      </div>
    );
  }

  const assessments = assessmentsResponse?.data ?? [];
  const latest = assessments[0] ?? null;
  const age = client.birth_date
    ? Math.floor((Date.now() - new Date(client.birth_date).getTime()) / (365.25 * 24 * 60 * 60 * 1000))
    : null;

  const selectedAssessment = selectedAssessmentId
    ? assessments.find(a => a.id === selectedAssessmentId) ?? latest
    : latest;

  const selectedFolds = selectedAssessment
    ? (selectedAssessment.folds as Record<string, number>)
    : {};

  return (
    <div className="space-y-6">
      {showToast && (
        <Toast message="Avaliação salva com sucesso!" onClose={clearSaved} />
      )}

      {/* Header — empilha no mobile */}
      <div className="flex flex-wrap items-center gap-3">
        <Link to="/clientes">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="h-11 w-11 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <span className="text-primary font-bold text-lg" style={{ fontFamily: 'var(--font-mono)' }}>
              {client.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-onix truncate" style={{ fontFamily: 'var(--font-display)' }}>
              {client.name}
            </h1>
            <p className="text-xs text-ink-400">
              Cadastrado em {new Date(client.created_at).toLocaleDateString('pt-BR')}
            </p>
          </div>
        </div>
        <Button onClick={() => navigate({ to: '/avaliacao/nova' })} className="w-full sm:w-auto">
          <Plus className="mr-2 h-4 w-4" />
          Nova Avaliação
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Coluna esquerda */}
        <div className="space-y-6">
          {/* Info do aluno */}
          <Card>
            <CardContent className="p-4 space-y-3">
              {[
                { icon: Mail, label: 'E-mail', value: client.email ?? '—' },
                { icon: Phone, label: 'Telefone', value: client.phone ?? '—' },
                { icon: User, label: 'Sexo', value: SEX_LABELS[client.sex] },
                { icon: Calendar, label: 'Idade', value: age !== null ? `${age} anos` : '—' },
              ].map((row) => (
                <div key={row.label} className="flex items-center gap-3">
                  <row.icon className="h-4 w-4 text-ink-300 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-ink-400">{row.label}</p>
                    <p className="text-sm text-onix truncate">{row.value}</p>
                  </div>
                </div>
              ))}
              {client.notes && (
                <div className="pt-2 border-t border-line-light">
                  <p className="text-xs text-ink-400 mb-1">Observações</p>
                  <p className="text-sm text-onix">{client.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Body Map readonly */}
          {selectedAssessment && (
            <Card>
              <CardHeader>
                <CardTitle>Mapa de dobras</CardTitle>
                <CardDescription>
                  {new Date(selectedAssessment.created_at).toLocaleDateString('pt-BR')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <BodyMap
                  sex={client.sex}
                  protocol={selectedAssessment.protocol}
                  values={Object.fromEntries(
                    Object.entries(selectedFolds).map(([k, v]) => [k, String(v)])
                  )}
                  mode="readonly"
                  filter="all"
                  showViewToggle={true}
                />
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {FOLDS.filter(f => {
                    const val = selectedFolds[f.key];
                    return val !== undefined && val > 0;
                  }).map((fold) => (
                    <div key={fold.key} className="flex items-center justify-between p-2 bg-paper rounded-lg">
                      <span className="text-xs text-ink-400 truncate">{fold.label}</span>
                      <span className="text-sm font-bold text-onix ml-2" style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}>
                        {selectedFolds[fold.key].toFixed(1)} mm
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 pt-3 border-t border-line-light text-xs text-ink-400">
                  <span className="font-semibold">Protocolo:</span> {PROTOCOL_LABELS[selectedAssessment.protocol]} ·{' '}
                  <span className="font-semibold">Fórmula:</span> {FORMULA_LABELS[selectedAssessment.formula]}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Resultado */}
          {selectedAssessment && (
            <Card>
              <CardHeader>
                <CardTitle>Última avaliação</CardTitle>
                <CardDescription>
                  {new Date(selectedAssessment.created_at).toLocaleDateString('pt-BR')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-deep rounded-xl p-6 text-center">
                  <p
                    className="text-4xl sm:text-5xl font-bold text-mint"
                    style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
                  >
                    {selectedAssessment.body_fat_percentage.toFixed(1)}%
                  </p>
                  <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
                    style={{ backgroundColor: `${getBandColor(selectedAssessment.classification)}20`, color: getBandColor(selectedAssessment.classification) }}>
                    {getBandLabel(selectedAssessment.classification)}
                  </div>
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:gap-x-6">
                  <dt className="text-ink-400">Massa gorda</dt>
                  <dd className="text-onix text-right font-semibold" style={{ fontFamily: 'var(--font-mono)' }}>
                    {selectedAssessment.fat_mass.toFixed(1)} kg
                  </dd>
                  <dt className="text-ink-400">Massa magra</dt>
                  <dd className="text-onix text-right font-semibold" style={{ fontFamily: 'var(--font-mono)' }}>
                    {selectedAssessment.lean_mass.toFixed(1)} kg
                  </dd>
                  <dt className="text-ink-400">IMC</dt>
                  <dd className="text-onix text-right font-semibold" style={{ fontFamily: 'var(--font-mono)' }}>
                    {selectedAssessment.bmi.toFixed(1)}
                  </dd>
                  <dt className="text-ink-400">Σ dobras</dt>
                  <dd className="text-onix text-right font-semibold" style={{ fontFamily: 'var(--font-mono)' }}>
                    {selectedAssessment.sum_folds.toFixed(1)} mm
                  </dd>
                </dl>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Coluna direita */}
        <div className="lg:col-span-2 space-y-6">
          <EvolutionChart assessments={assessments} />

          {/* Lista de avaliações — cards no mobile */}
          {assessments.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Histórico</CardTitle>
                <CardDescription>Toque numa linha para ver os detalhes</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-line-light">
                  {assessments.map((a, i) => {
                    const prev = assessments[i + 1];
                    const delta = prev ? a.body_fat_percentage - prev.body_fat_percentage : null;
                    const isSelected = a.id === (selectedAssessment?.id ?? latest?.id);

                    return (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => setSelectedAssessmentId(a.id)}
                        className={`w-full flex items-center gap-4 p-4 text-left transition-colors ${
                          isSelected ? 'bg-primary/5' : 'hover:bg-paper'
                        }`}
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-onix">
                            {new Date(a.created_at).toLocaleDateString('pt-BR')}
                          </p>
                          <p className="text-xs text-ink-400 truncate">
                            {PROTOCOL_LABELS[a.protocol]} · {FORMULA_LABELS[a.formula]}
                          </p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p
                            className="text-lg font-bold text-onix"
                            style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
                          >
                            {a.body_fat_percentage.toFixed(1)}%
                          </p>
                          {delta !== null && (
                            <p
                              className={`text-xs font-semibold ${
                                delta < 0 ? 'text-band-ideal' : delta > 0 ? 'text-band-high' : 'text-ink-400'
                              }`}
                              style={{ fontFamily: 'var(--font-mono)' }}
                            >
                              {delta > 0 ? '+' : ''}{delta.toFixed(1)} pp
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
