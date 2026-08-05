import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2, Search, Eye } from 'lucide-react';
import { Button } from '../../../components/Button';
import { Input } from '../../../components/Input';
import { Select } from '../../../components/Select';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../../../components/Card';
import { getClients, createClient, updateClient, deleteClient, getLatestAssessment } from '../../../lib/data';
import type { Database } from '../../../lib/database.types';

type Client = Database['public']['Tables']['clients']['Row'];
type Assessment = Database['public']['Tables']['assessments']['Row'];
type ClientCreateInput = Omit<Database['public']['Tables']['clients']['Insert'], 'professional_id'>;

export const Route = createFileRoute('/_protected/clientes/')({
  component: ClientesPage,
});

function ClientesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    birth_date: '',
    sex: 'male' as 'male' | 'female',
    notes: '',
  });

  const { data: clientsResponse } = useQuery({
    queryKey: ['clients'],
    queryFn: getClients,
  });

  const clients = clientsResponse?.data ?? [];
  const filteredClients = clients.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email?.toLowerCase().includes(search.toLowerCase())
  );

  const { data: latestAssessments } = useQuery({
    queryKey: ['latest-assessments', clients.map(c => c.id)],
    queryFn: async () => {
      const results = await Promise.all(clients.map(c => getLatestAssessment(c.id)));
      return results
        .filter((r): r is { data: Assessment; error: Error | null } => r.data !== null)
        .map(r => r.data);
    },
    enabled: clients.length > 0,
  });

  const createMutation = useMutation({
    mutationFn: (payload: ClientCreateInput) => createClient(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      setShowModal(false);
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Database['public']['Tables']['clients']['Update'] }) => updateClient(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      setShowModal(false);
      setEditingClient(null);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteClient,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    },
  });

  const resetForm = () => {
    setFormData({ name: '', email: '', phone: '', birth_date: '', sex: 'male', notes: '' });
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const payload = {
      name: formData.name,
      email: formData.email || null,
      phone: formData.phone || null,
      birth_date: formData.birth_date || null,
      sex: formData.sex,
      notes: formData.notes || null,
    };
    if (editingClient) {
      updateMutation.mutate({ id: editingClient.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const openEditModal = (client: Client) => {
    setEditingClient(client);
    setFormData({
      name: client.name,
      email: client.email || '',
      phone: client.phone || '',
      birth_date: client.birth_date || '',
      sex: client.sex,
      notes: client.notes || '',
    });
    setShowModal(true);
  };

  const openCreateModal = () => {
    setEditingClient(null);
    resetForm();
    setShowModal(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-onix" style={{ fontFamily: 'var(--font-display)' }}>Alunos</h1>
          <p className="mt-1 text-sm text-ink-400">Gerencie seus alunos e histórico</p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Aluno
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-300" />
        <input
          type="text"
          placeholder="Buscar alunos..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 h-12 border border-line-light rounded-xl bg-white text-sm text-onix placeholder:text-ink-300 focus:outline-none focus:ring-2 focus:ring-sea focus:border-transparent"
        />
      </div>

      {/* Desktop: tabela | Mobile: cards */}
      {filteredClients.length === 0 ? (
        <div className="p-8 text-center text-ink-400 bg-white rounded-xl border border-line-light">
          {search ? 'Nenhum aluno encontrado' : 'Nenhum aluno cadastrado'}
        </div>
      ) : (
        <>
          {/* Cards no mobile */}
          <div className="md:hidden space-y-3">
            {filteredClients.map((client) => {
              const latest = latestAssessments?.find(a => a.client_id === client.id);
              return (
                <Link
                  key={client.id}
                  to="/clientes/$clientId"
                  params={{ clientId: client.id }}
                  className="block p-4 bg-white rounded-xl border border-line-light hover:border-sea transition-all duration-200"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <span className="text-primary font-bold" style={{ fontFamily: 'var(--font-mono)' }}>
                        {client.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-onix truncate">{client.name}</p>
                      <p className="text-xs text-ink-400">
                        {latest
                          ? `Última avaliação: ${new Date(latest.created_at).toLocaleDateString('pt-BR')}`
                          : 'Nenhuma avaliação'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        type="button"
                        onClick={(e) => { e.preventDefault(); openEditModal(client); }}
                        className="w-11 h-11 rounded-xl flex items-center justify-center text-ink-400 hover:bg-paper transition-colors"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          if (window.confirm('Tem certeza que deseja excluir este aluno? Esta ação não pode ser desfeita.')) {
                            deleteMutation.mutate(client.id);
                          }
                        }}
                        className="w-11 h-11 rounded-xl flex items-center justify-center text-band-high hover:bg-band-high/10 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Tabela no desktop */}
          <div className="hidden md:block">
            <Card>
              <CardContent className="p-0">
                <table className="w-full">
                  <thead className="bg-paper">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-ink-400 uppercase tracking-wider">Aluno</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-ink-400 uppercase tracking-wider">Sexo</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-ink-400 uppercase tracking-wider">Idade</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-ink-400 uppercase tracking-wider">Última Avaliação</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-ink-400 uppercase tracking-wider">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line-light">
                    {filteredClients.map((client) => {
                      const latest = latestAssessments?.find(a => a.client_id === client.id);
                      return (
                        <tr key={client.id} className="hover:bg-paper transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center">
                              <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center">
                                <span className="text-primary font-bold text-sm" style={{ fontFamily: 'var(--font-mono)' }}>
                                  {client.name.charAt(0).toUpperCase()}
                                </span>
                              </div>
                              <div className="ml-4">
                                <p className="text-sm font-semibold text-onix">{client.name}</p>
                                {client.email && <p className="text-xs text-ink-400">{client.email}</p>}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-onix">
                            {client.sex === 'male' ? 'Masculino' : 'Feminino'}
                          </td>
                          <td className="px-6 py-4 text-sm text-onix" style={{ fontFamily: 'var(--font-mono)' }}>
                            {client.birth_date
                              ? Math.floor((Date.now() - new Date(client.birth_date).getTime()) / (365.25 * 24 * 60 * 60 * 1000))
                              : '—'}
                          </td>
                          <td className="px-6 py-4 text-sm text-ink-400">
                            {latest
                              ? new Date(latest.created_at).toLocaleDateString('pt-BR')
                              : '—'}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-1">
                              <Link to="/clientes/$clientId" params={{ clientId: client.id }}>
                                <Button variant="ghost" size="sm">
                                  <Eye className="h-4 w-4" />
                                </Button>
                              </Link>
                              <Button variant="ghost" size="sm" onClick={() => openEditModal(client)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => {
                                if (window.confirm('Tem certeza que deseja excluir este aluno? Esta ação não pode ser desfeita.')) {
                                  deleteMutation.mutate(client.id);
                                }
                              }} className="text-band-high hover:text-band-high">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-full items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="fixed inset-0 bg-onix/50" onClick={() => { setShowModal(false); resetForm(); setEditingClient(null); }} />
            <Card className="w-full sm:max-w-md relative rounded-b-none sm:rounded-xl">
              <CardHeader>
                <CardTitle>{editingClient ? 'Editar Aluno' : 'Novo Aluno'}</CardTitle>
                <CardDescription>Preencha os dados do aluno</CardDescription>
              </CardHeader>
              <form onSubmit={handleSubmit}>
                <CardContent className="space-y-4">
                  <Input
                    label="Nome completo"
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    autoFocus
                  />
                  <Input
                    label="E-mail"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    autoComplete="email"
                  />
                  <Input
                    label="Telefone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    autoComplete="tel"
                  />
                  <Input
                    label="Data de nascimento"
                    type="date"
                    value={formData.birth_date}
                    onChange={(e) => setFormData({ ...formData, birth_date: e.target.value })}
                  />
                  <Select
                    label="Sexo"
                    value={formData.sex}
                    onChange={(e) => setFormData({ ...formData, sex: e.target.value as 'male' | 'female' })}
                    options={[
                      { value: 'male', label: 'Masculino' },
                      { value: 'female', label: 'Feminino' },
                    ]}
                  />
                  <div className="space-y-1.5">
                    <label htmlFor="notes" className="block text-xs font-semibold text-ink-500 uppercase tracking-wider">
                      Observações
                    </label>
                    <textarea
                      id="notes"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      rows={3}
                      className="flex w-full rounded-xl border border-line-light bg-white px-3 py-2 text-sm text-onix focus:outline-none focus:ring-2 focus:ring-sea focus:border-transparent transition-colors"
                    />
                  </div>
                  {(createMutation.isError || updateMutation.isError) && (
                    <div className="text-sm text-band-high text-center" role="alert">
                      Erro ao salvar aluno. Tente novamente.
                    </div>
                  )}
                </CardContent>
                <CardFooter className="justify-end gap-3 pb-[env(safe-area-inset-bottom,16px)]">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => { setShowModal(false); resetForm(); setEditingClient(null); }}
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    loading={createMutation.isPending || updateMutation.isPending}
                  >
                    {editingClient ? 'Salvar alterações' : 'Criar aluno'}
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
