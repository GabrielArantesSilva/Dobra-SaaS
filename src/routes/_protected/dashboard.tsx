import { createFileRoute, Link } from '@tanstack/react-router';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/Button';
import { getClients, getAssessmentsByClient } from '../../lib/data';
import { useQuery } from '@tanstack/react-query';
import { Users, ClipboardList, TrendingUp, AlertTriangle, ArrowRight } from 'lucide-react';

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

  const allAssessments = recentAssessments ?? [];

  const clientsImproving = clients?.data?.filter(client => {
    const clientAssessments = allAssessments.filter(a => a.client_id === client.id);
    if (clientAssessments.length < 2) return false;
    return clientAssessments[0].body_fat_percentage < clientAssessments[1].body_fat_percentage;
  }).length ?? 0;

  const avgBodyFat = (() => {
    if (!clients?.data || allAssessments.length === 0) return null;
    const latestByClient = clients.data.map(c => allAssessments.find(a => a.client_id === c.id)).filter(Boolean);
    if (latestByClient.length === 0) return null;
    const sum = latestByClient.reduce((acc, a) => acc + (a?.body_fat_percentage ?? 0), 0);
    return sum / latestByClient.length;
  })();

  const clientsNeedingReassessment = clients?.data?.filter(client => {
    const latest = allAssessments.find(a => a.client_id === client.id);
    if (!latest) return true;
    const daysSince = (Date.now() - new Date(latest.created_at).getTime()) / (1000 * 60 * 60 * 24);
    return daysSince > 60;
  }) ?? [];

  const recentMeasurements = allAssessments.slice(0, 5).map((a) => {
    const prev = allAssessments.find(p => p.client_id === a.client_id && p.id !== a.id);
    const delta = prev ? a.body_fat_percentage - prev.body_fat_percentage : null;
    const client = clients?.data?.find(c => c.id === a.client_id);
    return { ...a, clientName: client?.name ?? 'Aluno', delta };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-onix" style={{ fontFamily: 'var(--font-display)' }}>
          Painel
        </h1>
        <p className="mt-1 text-sm text-ink-400">
          Bem-vindo, {user?.user_metadata?.full_name || 'Profissional'}
        </p>
      </div>

      {/* Card destaque */}
      <div className="bg-deep rounded-2xl p-5 sm:p-6 text-center">
        <p className="text-xs font-semibold text-ink-300 uppercase tracking-widest mb-1">
          Alunos melhorando
        </p>
        <p
          className="text-3xl sm:text-4xl font-bold text-mint"
          style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
        >
          {clientsImproving}<span className="text-lg text-ink-300">/{totalClients}</span>
        </p>
        <p className="text-xs text-ink-400 mt-1">com %G em queda na última medição</p>
      </div>

      {/* Métricas */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: 'Alunos', value: totalClients, icon: Users },
          { label: 'Avaliações', value: allAssessments.length, icon: ClipboardList },
          { label: '%G médio', value: avgBodyFat !== null ? `${avgBodyFat.toFixed(1)}%` : '—', icon: TrendingUp },
          { label: 'Reavaliar', value: clientsNeedingReassessment.length, icon: AlertTriangle },
        ].map((m) => (
          <div key={m.label} className="p-4 bg-white rounded-xl border border-line-light">
            <m.icon className="h-4 w-4 text-ink-300 mb-2" />
            <p
              className="text-xl font-bold text-onix"
              style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
            >
              {m.value}
            </p>
            <p className="text-xs text-ink-400 mt-0.5">{m.label}</p>
          </div>
        ))}
      </div>

      {/* Hora de reavaliar */}
      {clientsNeedingReassessment.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-ink-500 uppercase tracking-wider mb-3">
            Hora de reavaliar
          </h2>
          <div className="space-y-2">
            {clientsNeedingReassessment.map((client) => (
              <div key={client.id} className="flex items-center gap-3 p-3 bg-white rounded-xl border border-line-light">
                <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-primary font-bold text-sm" style={{ fontFamily: 'var(--font-mono)' }}>
                    {client.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-onix truncate">{client.name}</p>
                </div>
                <Link to="/avaliacao/nova" search={{ clientId: client.id }}>
                  <Button size="sm" className="flex-shrink-0 h-11 px-4">
                    Medir
                    <ArrowRight className="h-3 w-3 ml-1" />
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Últimas medições */}
      <div>
        <h2 className="text-sm font-semibold text-ink-500 uppercase tracking-wider mb-3">
          Últimas medições
        </h2>
        {recentMeasurements.length === 0 ? (
          <div className="p-8 text-center text-ink-400 text-sm bg-white rounded-xl border border-line-light">
            Nenhuma avaliação realizada ainda
          </div>
        ) : (
          <div className="space-y-2">
            {recentMeasurements.map((m) => (
              <div key={m.id} className="flex items-center gap-3 p-3 bg-white rounded-xl border border-line-light">
                <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-primary font-bold text-sm" style={{ fontFamily: 'var(--font-mono)' }}>
                    {m.clientName.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-onix truncate">{m.clientName}</p>
                  <p className="text-xs text-ink-400">
                    {new Date(m.created_at).toLocaleDateString('pt-BR')}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p
                    className="text-lg font-bold text-onix"
                    style={{ fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums' }}
                  >
                    {m.body_fat_percentage.toFixed(1)}%
                  </p>
                  {m.delta !== null && (
                    <p
                      className={`text-xs font-semibold ${
                        m.delta < 0 ? 'text-band-ideal' : m.delta > 0 ? 'text-band-high' : 'text-ink-400'
                      }`}
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      {m.delta > 0 ? '+' : ''}{m.delta.toFixed(1)} pp
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
