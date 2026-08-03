import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2, Search, Eye } from 'lucide-react';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Select } from '../../components/Select';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../../components/Card';
import { getClients, createClient, updateClient, deleteClient, getLatestAssessment } from '../../lib/data';
import type { Database } from '../../lib/database.types';

type Assessment = Database['public']['Tables']['assessments']['Row'];
type ClientCreateInput = Omit<Database['public']['Tables']['clients']['Insert'], 'professional_id'>;

export const Route = createFileRoute('/_protected/clientes')({
  component: ClientesPage,
});

function ClientesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingClient, setEditingClient] = useState<any>(null);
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

  const openEditModal = (client: any) => {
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Alunos</h1>
          <p className="mt-1 text-gray-600">Gerencie seus alunos e histórico</p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Aluno
        </Button>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar alunos..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aluno</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sexo</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Idade</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ultima Avaliacao</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acoes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredClients.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                      {search ? 'Nenhum aluno encontrado' : 'Nenhum aluno cadastrado'}
                    </td>
                  </tr>
                ) : (
                  filteredClients.map((client) => (
                    <tr key={client.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="text-primary font-medium">
                              {client.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div className="ml-4">
                            <p className="text-sm font-medium text-gray-900">{client.name}</p>
                            {client.email && <p className="text-sm text-gray-500">{client.email}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {client.sex === 'male' ? 'Masculino' : 'Feminino'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {client.birth_date 
                          ? Math.floor((Date.now() - new Date(client.birth_date).getTime()) / (365.25 * 24 * 60 * 60 * 1000))
                          : '—'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {(() => {
                          const latest = latestAssessments?.find(a => a.client_id === client.id);
                          return latest
                            ? new Date(latest.created_at).toLocaleDateString('pt-BR')
                            : '—';
                        })()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <Link to={'/clientes/' + client.id}>
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button variant="ghost" size="sm" onClick={() => openEditModal(client)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => deleteMutation.mutate(client.id)} className="text-red-600 hover:text-red-900">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/50" onClick={() => { setShowModal(false); resetForm(); setEditingClient(null); }} />
            <Card className="w-full max-w-md relative">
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
                  <div className="space-y-1">
                    <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
                      Observações
                    </label>
                    <textarea
                      id="notes"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      rows={3}
                      className="flex w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                    />
                  </div>
                  {(createMutation.isError || updateMutation.isError) && (
                    <div className="text-sm text-red-600 text-center" role="alert">
                      Erro ao salvar aluno. Tente novamente.
                    </div>
                  )}
                </CardContent>
                <CardFooter className="justify-end space-x-3">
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
