import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Save, ArrowLeft, LogOut, Users, ClipboardList } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { getProfile, updateProfile, getProfileStats } from '../../lib/data';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Card, CardContent } from '../../components/Card';
import { Toast } from '../../components/Toast';

export const Route = createFileRoute('/_protected/profile')({
  component: ProfilePage,
});

function ProfilePage() {
  const { user, signOut } = useAuth();
  const queryClient = useQueryClient();

  const { data: profileResponse, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: getProfile,
  });

  const { data: statsResponse } = useQuery({
    queryKey: ['profileStats'],
    queryFn: getProfileStats,
  });

  const [formData, setFormData] = useState({ full_name: '' });
  const [initialized, setInitialized] = useState(false);

  if (!initialized && profileResponse?.data) {
    setFormData({ full_name: profileResponse.data.full_name ?? '' });
    setInitialized(true);
  }

  const updateMutation = useMutation({
    mutationFn: (updates: { full_name?: string }) => updateProfile(updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate({ full_name: formData.full_name || undefined });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  const profile = profileResponse?.data;
  const stats = statsResponse?.data;
  const initials = (profile?.full_name ?? user?.email ?? '?')
    .split(' ')
    .map((w: string) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/dashboard">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-onix" style={{ fontFamily: 'var(--font-display)' }}>Perfil</h1>
          <p className="mt-1 text-sm text-ink-400">Gerencie suas informações de conta</p>
        </div>
      </div>

      {/* Avatar + Info */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-5">
            <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <span className="text-2xl font-bold text-primary" style={{ fontFamily: 'var(--font-display)' }}>
                {initials}
              </span>
            </div>
            <div className="min-w-0">
              <h2 className="text-xl font-bold text-onix truncate" style={{ fontFamily: 'var(--font-display)' }}>
                {profile?.full_name || 'Sem nome'}
              </h2>
              <p className="text-sm text-ink-400 truncate">{user?.email}</p>
              <p className="text-xs text-ink-300 mt-1">
                Membro desde {user?.created_at ? new Date(user.created_at).toLocaleDateString('pt-BR') : '—'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-onix" style={{ fontFamily: 'var(--font-mono)' }}>
                  {stats?.clientCount ?? 0}
                </p>
                <p className="text-xs text-ink-400">Alunos</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <ClipboardList className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-onix" style={{ fontFamily: 'var(--font-mono)' }}>
                  {stats?.assessmentCount ?? 0}
                </p>
                <p className="text-xs text-ink-400">Avaliações</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Edit name */}
      <Card>
        <CardContent className="pt-6">
          <h3 className="text-sm font-semibold text-onix mb-4" style={{ fontFamily: 'var(--font-display)' }}>
            Informações pessoais
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Nome completo"
              type="text"
              value={formData.full_name}
              onChange={(e) => setFormData({ full_name: e.target.value })}
              placeholder="Seu nome"
            />
            <Input
              label="E-mail"
              type="email"
              value={user?.email ?? ''}
              disabled
              helperText="O e-mail não pode ser alterado"
            />
            <div className="flex justify-end">
              <Button type="submit" loading={updateMutation.isPending}>
                <Save className="mr-2 h-4 w-4" />
                Salvar
              </Button>
            </div>
          </form>
          {updateMutation.isSuccess && (
            <Toast
              message="Perfil atualizado!"
              variant="success"
              onClose={() => updateMutation.reset()}
              duration={3000}
            />
          )}
          {updateMutation.isError && (
            <Toast
              message="Erro ao atualizar. Tente novamente."
              variant="error"
              onClose={() => updateMutation.reset()}
              duration={4000}
            />
          )}
        </CardContent>
      </Card>

      {/* Account + Sign out */}
      <Card>
        <CardContent className="pt-6">
          <h3 className="text-sm font-semibold text-onix mb-4" style={{ fontFamily: 'var(--font-display)' }}>
            Conta
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-paper rounded-xl">
              <span className="text-sm text-ink-400">ID</span>
              <span className="text-sm text-onix" style={{ fontFamily: 'var(--font-mono)' }}>
                {user?.id.slice(0, 8)}...
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-paper rounded-xl">
              <span className="text-sm text-ink-400">Plano</span>
              <span className="text-sm font-semibold text-primary">Free</span>
            </div>
          </div>
          <div className="mt-6">
            <Button variant="danger" className="w-full" onClick={() => signOut()}>
              <LogOut className="mr-2 h-4 w-4" />
              Sair da conta
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
