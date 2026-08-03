import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Plus, Trash2, ClipboardList, Calendar, Mail, Phone, User } from 'lucide-react';
import { getClient, getAssessmentsByClient, deleteAssessment } from '../../lib/data';
import { PROTOCOL_LABELS, FORMULA_LABELS, SEX_LABELS } from '../../lib/bodyfat';
import { Button } from '../../components/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/Card';
import { cn } from '../../utils/cn';

export const Route = createFileRoute('/_protected/clientes/$clientId')({
  component: ClienteDetailPage,
});

const CLASSIFICATION_STYLES: Record<string, string> = {
  low: 'bg-blue-100 text-blue-800',
  ideal: 'bg-green-100 text-green-800',
  overweight: 'bg-yellow-100 text-yellow-800',
  high: 'bg-red-100 text-red-800',
};

const CLASSIFICATION_LABELS: Record<string, string> = {
  low: 'Baixo',
  ideal: 'Ideal',
  overweight: 'Sobrepeso',
  high: 'Elevado',
};

function ClienteDetailPage() {
  const { clientId } = Route.useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: clientResponse, isLoading: loadingClient } = useQuery({
    queryKey: ['client', clientId],
    queryFn: () => getClient(clientId),
  });

  const { data: assessmentsResponse, isLoading: loadingAssessments } = useQuery({
    queryKey: ['assessments', clientId],
    queryFn: () => getAssessmentsByClient(clientId),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAssessment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assessments', clientId] });
      queryClient.invalidateQueries({ queryKey: ['recent-assessments'] });
      queryClient.invalidateQueries({ queryKey: ['latest-assessments'] });
    },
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
        <p className="text-gray-600">Aluno não encontrado</p>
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

  const infoRows = [
    { label: 'E-mail', value: client.email ?? '—', icon: Mail },
    { label: 'Telefone', value: client.phone ?? '—', icon: Phone },
    { label: 'Sexo', value: SEX_LABELS[client.sex], icon: User },
    { label: 'Idade', value: age !== null ? `${age} anos` : '—', icon: Calendar },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/clientes">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <span className="text-primary font-bold text-lg">
                  {client.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{client.name}</h1>
                <p className="text-sm text-gray-500">
                  Cadastrado em {new Date(client.created_at).toLocaleDateString('pt-BR')}
                </p>
              </div>
            </div>
          </div>
        </div>
        <Button onClick={() => navigate({ to: '/avaliacao/nova' })}>
          <Plus className="mr-2 h-4 w-4" />
          Nova Avaliação
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Informações do aluno</CardTitle>
          <CardDescription>Dados cadastrais</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {infoRows.map((row) => (
              <div key={row.label} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <row.icon className="h-5 w-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500">{row.label}</p>
                  <p className="text-sm font-medium text-gray-900">{row.value}</p>
                </div>
              </div>
            ))}
          </div>
          {client.notes && (
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500 mb-1">Observações</p>
              <p className="text-sm text-gray-900">{client.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {latest && (
        <Card>
          <CardHeader>
            <CardTitle>Última avaliação</CardTitle>
            <CardDescription>{new Date(latest.created_at).toLocaleDateString('pt-BR')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-center gap-6">
              <div>
                <p className="text-sm text-gray-500">Gordura corporal</p>
                <p className="text-4xl font-bold text-gray-900">{latest.body_fat_percentage.toFixed(1)}%</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className={cn('inline-flex items-center px-3 py-1 rounded-full text-sm font-medium', CLASSIFICATION_STYLES[latest.classification])}>
                  {CLASSIFICATION_LABELS[latest.classification]}
                </span>
              </div>
              <dl className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                <dt className="text-gray-500">Protocolo</dt>
                <dd className="font-medium text-gray-900">{PROTOCOL_LABELS[latest.protocol]}</dd>
                <dt className="text-gray-500">Fórmula</dt>
                <dd className="font-medium text-gray-900">{FORMULA_LABELS[latest.formula]}</dd>
                <dt className="text-gray-500">Massa gorda</dt>
                <dd className="font-medium text-gray-900">{latest.fat_mass.toFixed(1)} kg</dd>
                <dt className="text-gray-500">Massa magra</dt>
                <dd className="font-medium text-gray-900">{latest.lean_mass.toFixed(1)} kg</dd>
                <dt className="text-gray-500">IMC</dt>
                <dd className="font-medium text-gray-900">{latest.bmi.toFixed(1)}</dd>
              </dl>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Histórico de avaliações</CardTitle>
          <CardDescription>{loadingAssessments ? 'Carregando...' : `${assessments.length} avaliação(ões)`}</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {assessments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500">
              <ClipboardList className="h-8 w-8 mb-2" />
              <p>Nenhuma avaliação registrada ainda</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Protocolo</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fórmula</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">% Gordura</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Classificação</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {assessments.map((assessment) => (
                    <tr key={assessment.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-900 whitespace-nowrap">
                        {new Date(assessment.created_at).toLocaleDateString('pt-BR')}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">{PROTOCOL_LABELS[assessment.protocol]}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">{FORMULA_LABELS[assessment.formula]}</td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                        {assessment.body_fat_percentage.toFixed(1)}%
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn('inline-flex items-center px-2 py-1 rounded-full text-xs font-medium', CLASSIFICATION_STYLES[assessment.classification])}>
                          {CLASSIFICATION_LABELS[assessment.classification]}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:text-red-900"
                          onClick={() => deleteMutation.mutate(assessment.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
