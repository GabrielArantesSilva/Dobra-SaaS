import { createFileRoute, Link } from '@tanstack/react-router';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/Card';
import { getClients, getAssessmentsByClient } from '../../lib/data';
import { useQuery } from '@tanstack/react-query';
import { Users, ClipboardList, TrendingUp, AlertCircle } from 'lucide-react';
import { cn } from '../../utils/cn';

export const Route = createFileRoute('/_protected/dashboard')({
  component: DashboardPage,
});

function DashboardPage() {
  const { user } = useAuth();
  
  const { data: clients } = useQuery({
    queryKey: ['clients'],
    queryFn: getClients,
  });

  const totalClients = clients?.data?.length ?? 0;
  
  // Get recent assessments across all clients
  const { data: recentAssessments } = useQuery({
    queryKey: ['recent-assessments'],
    queryFn: async () => {
      if (!clients?.data) return [];
      const allAssessments = await Promise.all(
        clients.data.map(client => getAssessmentsByClient(client.id))
      );
      return allAssessments
        .flatMap(r => r.data ?? [])
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    },
    enabled: !!clients?.data,
  });

  const recentAssessmentsData = recentAssessments ?? [];
  const recentAssessmentsDisplay = recentAssessmentsData.slice(0, 5);

  // Count clients needing reassessment (older than 30 days)
  const clientsNeedingReassessment = clients?.data?.filter(client => {
    const latest = recentAssessmentsData.find(a => a.client_id === client.id);
    if (!latest) return true;
    const daysSince = (Date.now() - new Date(latest.created_at).getTime()) / (1000 * 60 * 60 * 24);
    return daysSince > 30;
  }).length ?? 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-gray-600">Bem-vindo de volta, {user?.user_metadata?.full_name || 'Profissional'}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total de Alunos</p>
                <p className="text-3xl font-bold text-gray-900">{totalClients}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full text-blue-600">
                <Users className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avaliações Recentes</p>
                <p className="text-3xl font-bold text-gray-900">{recentAssessmentsData.length}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full text-green-600">
                <ClipboardList className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Precisam Reavaliação</p>
                <p className="text-3xl font-bold text-gray-900">{clientsNeedingReassessment}</p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-full text-yellow-600">
                <AlertCircle className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Ciclo Atual</p>
                <p className="text-3xl font-bold text-gray-900">R$ 5,00</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full text-purple-600">
                <TrendingUp className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Ações Rápidas</CardTitle>
            <CardDescription>Comece uma nova avaliação ou gerencie seus alunos</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link to="/avaliacao/nova">
              <Button className="w-full justify-start" size="lg">
                <ClipboardList className="mr-2 h-5 w-5" />
                Nova Avaliação
              </Button>
            </Link>
            <Link to="/clientes">
              <Button variant="outline" className="w-full justify-start" size="lg">
                <Users className="mr-2 h-5 w-5" />
                Gerenciar Alunos
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Recent Assessments */}
        <Card>
          <CardHeader>
            <CardTitle>Avaliações Recentes</CardTitle>
            <CardDescription>Últimas medições realizadas</CardDescription>
          </CardHeader>
          <CardContent>
            {recentAssessmentsDisplay.length === 0 ? (
              <p className="text-center text-gray-500 py-8">Nenhuma avaliação realizada ainda</p>
            ) : (
              <div className="space-y-3">
                {recentAssessmentsDisplay.map((assessment) => {
                  const client = clients?.data?.find(c => c.id === assessment.client_id);
                  const classificationColors = {
                    low: 'bg-blue-100 text-blue-800',
                    ideal: 'bg-green-100 text-green-800',
                    overweight: 'bg-yellow-100 text-yellow-800',
                    high: 'bg-red-100 text-red-800',
                  };
                  const classificationLabels = {
                    low: 'Baixo',
                    ideal: 'Ideal',
                    overweight: 'Sobrepeso',
                    high: 'Elevado',
                  };
                  
                  return (
                    <div key={assessment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">{client?.name || 'Aluno'}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(assessment.created_at).toLocaleDateString('pt-BR')} •{' '}
                          {assessment.protocol.toUpperCase()} • {assessment.formula.toUpperCase()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-gray-900">{assessment.body_fat_percentage.toFixed(1)}%</p>
                        <span className={cn('inline-flex items-center px-2 py-1 rounded-full text-xs font-medium', classificationColors[assessment.classification])}>
                          {classificationLabels[assessment.classification]}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
