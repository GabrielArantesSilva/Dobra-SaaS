import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Save, Calculator, RefreshCw } from 'lucide-react';
import { getClients, createAssessment } from '../../../lib/data';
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
import { Button } from '../../../components/Button';
import { Input } from '../../../components/Input';
import { Select } from '../../../components/Select';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../../components/Card';

export const Route = createFileRoute('/_protected/avaliacao/nova')({
  component: NovaAvaliacaoPage,
});

const PROTOCOL_OPTIONS: { value: Protocol; label: string }[] = [
  { value: 'jp3', label: PROTOCOL_LABELS.jp3 },
  { value: 'jp7', label: PROTOCOL_LABELS.jp7 },
  { value: 'dw', label: PROTOCOL_LABELS.dw },
];

const FORMULA_OPTIONS: { value: Formula; label: string }[] = [
  { value: 'siri', label: FORMULA_LABELS.siri },
  { value: 'brozek', label: FORMULA_LABELS.brozek },
  { value: 'behnke', label: FORMULA_LABELS.behnke },
];

const SEX_OPTIONS: { value: Sex; label: string }[] = [
  { value: 'male', label: SEX_LABELS.male },
  { value: 'female', label: SEX_LABELS.female },
];

const parseNum = (value: string): number => {
  const n = parseFloat(value);
  return isNaN(n) ? 0 : n;
};

function ResultCard({ result }: { result: AssessmentResult }) {
  const band = result.classification;
  const metrics = [
    { label: 'Massa gorda', value: `${result.fatMass.toFixed(1)} kg` },
    { label: 'Massa magra', value: `${result.leanMass.toFixed(1)} kg` },
    { label: 'IMC', value: result.bmi.toFixed(1) },
    { label: 'Soma de dobras', value: `${result.sumFolds.toFixed(1)} mm` },
    { label: 'Densidade', value: result.density.toFixed(4) },
  ];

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
        <div className="flex items-center justify-between p-4 rounded-lg" style={{ backgroundColor: `${band.color}1a` }}>
          <div>
            <p className="text-sm font-medium text-gray-600">Percentual de gordura</p>
            <p className="text-4xl font-bold" style={{ color: band.color }}>
              {result.bodyFat.toFixed(1)}%
            </p>
          </div>
          <span
            className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold"
            style={{ backgroundColor: band.color, color: '#ffffff' }}
          >
            {band.label}
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {metrics.map((metric) => (
            <div key={metric.label} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-600">{metric.label}</span>
              <span className="text-sm font-semibold text-gray-900">{metric.value}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function NovaAvaliacaoPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [clientId, setClientId] = useState('');
  const [sex, setSex] = useState<Sex>('male');
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [protocol, setProtocol] = useState<Protocol>('jp3');
  const [formula, setFormula] = useState<Formula>('siri');
  const [folds, setFolds] = useState<Record<string, string>>({});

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
        navigate({ to: `/clientes/${vars.clientId}` });
      }
    },
  });

  const handleClientChange = (value: string) => {
    setClientId(value);
    const client = clients.find(c => c.id === value);
    if (client) {
      setSex(client.sex);
      if (client.birth_date) {
        const birth = new Date(client.birth_date);
        const diff = Date.now() - birth.getTime();
        setAge(String(Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000))));
      }
    }
  };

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

  const handleSave = () => {
    if (!result) return;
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

  const resetFolds = () => setFolds({});

  const warning = FORMULA_WARNINGS[formula];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Nova Avaliação</h1>
          <p className="mt-1 text-gray-600">Preencha os dados e as dobras cutâneas</p>
        </div>
        <Button
          onClick={handleSave}
          loading={saveMutation.isPending}
          disabled={!result || !clientId}
        >
          <Save className="mr-2 h-4 w-4" />
          Salvar avaliação
        </Button>
      </div>

      {saveMutation.isError && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-md" role="alert">
          Erro ao salvar a avaliação. Verifique sua conexão e tente novamente.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Dados do aluno</CardTitle>
              <CardDescription>Aluno e medidas básicas</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Select
                label="Aluno"
                value={clientId}
                onChange={(e) => handleClientChange(e.target.value)}
                placeholder="Selecione um aluno"
                options={clients.map(c => ({ value: c.id, label: c.name }))}
                required
              />
              <Select
                label="Sexo"
                value={sex}
                onChange={(e) => setSex(e.target.value as Sex)}
                options={SEX_OPTIONS}
              />
              <div className="grid gap-4 sm:grid-cols-3">
                <Input
                  label="Idade (anos)"
                  type="number"
                  min={5}
                  max={100}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  required
                />
                <Input
                  label="Peso (kg)"
                  type="number"
                  min={0}
                  step="0.1"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  required
                />
                <Input
                  label="Altura (cm)"
                  type="number"
                  min={0}
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  required
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Protocolo e fórmula</CardTitle>
              <CardDescription>Escolha o método de cálculo</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Select
                label="Protocolo"
                value={protocol}
                onChange={(e) => setProtocol(e.target.value as Protocol)}
                options={PROTOCOL_OPTIONS}
              />
              <Select
                label="Fórmula de conversão"
                value={formula}
                onChange={(e) => setFormula(e.target.value as Formula)}
                options={FORMULA_OPTIONS}
              />
              {warning && (
                <div className="p-3 bg-yellow-50 border border-yellow-200 text-yellow-800 text-sm rounded-md">
                  {warning}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>Dobras cutâneas</CardTitle>
                <CardDescription>
                  {requiredFolds.length} dobras — protocolo {PROTOCOL_LABELS[protocol]}
                </CardDescription>
              </div>
              <Button variant="ghost" size="sm" onClick={resetFolds}>
                <RefreshCw className="mr-1 h-4 w-4" />
                Limpar
              </Button>
            </CardHeader>
            <CardContent className="space-y-5">
              {['front', 'back'].map((view) => {
                const viewFolds = FOLDS.filter(f => requiredFolds.includes(f.key) && f.view === view);
                if (viewFolds.length === 0) return null;
                return (
                  <div key={view} className="space-y-3">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      {view === 'front' ? 'Vista anterior' : 'Vista posterior'}
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {viewFolds.map((fold) => (
                        <Input
                          key={fold.key}
                          label={fold.label}
                          type="number"
                          min={0}
                          step="0.1"
                          helperText={fold.description}
                          value={folds[fold.key] ?? ''}
                          onChange={(e) => setFolds(prev => ({ ...prev, [fold.key]: e.target.value }))}
                          required
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {result ? (
            <ResultCard result={result} />
          ) : (
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-center gap-2 py-8 text-gray-500">
                  <Calculator className="h-5 w-5" />
                  <p>Preencha as dobras e medidas para calcular o resultado</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
