import { supabase } from './supabase';
import type { Database } from './database.types';
import { calculateAssessment, type AssessmentInput } from './bodyfat';

type Client = Database['public']['Tables']['clients']['Row'];
type ClientInsert = Database['public']['Tables']['clients']['Insert'];
type ClientUpdate = Database['public']['Tables']['clients']['Update'];

type Assessment = Database['public']['Tables']['assessments']['Row'];
type AssessmentInsert = Database['public']['Tables']['assessments']['Insert'];

type Profile = Database['public']['Tables']['profiles']['Row'];

// Clients
export async function getClients(): Promise<{ data: Client[] | null; error: Error | null }> {
  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .order('created_at', { ascending: false });
  return { data, error: error as Error | null };
}

export async function getClient(id: string): Promise<{ data: Client | null; error: Error | null }> {
  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .eq('id', id)
    .single();
  return { data, error: error as Error | null };
}

type ClientInput = Omit<ClientInsert, 'professional_id'>;

export async function createClient(client: ClientInput): Promise<{ data: Client | null; error: Error | null }> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { data: null, error: new Error('Usuário não autenticado') };
  }
  const { data, error } = await supabase
    .from('clients')
    .insert({ ...client, professional_id: user.id })
    .select()
    .single();
  return { data, error: error as Error | null };
}

export async function updateClient(id: string, updates: ClientUpdate): Promise<{ data: Client | null; error: Error | null }> {
  const { data, error } = await supabase
    .from('clients')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  return { data, error: error as Error | null };
}

export async function deleteClient(id: string): Promise<{ error: Error | null }> {
  const { error } = await supabase.from('clients').delete().eq('id', id);
  return { error: error as Error | null };
}

// Assessments
export async function getAssessmentsByClient(clientId: string): Promise<{ data: Assessment[] | null; error: Error | null }> {
  const { data, error } = await supabase
    .from('assessments')
    .select('*')
    .eq('client_id', clientId)
    .order('created_at', { ascending: false });
  return { data, error: error as Error | null };
}

export async function getLatestAssessment(clientId: string): Promise<{ data: Assessment | null; error: Error | null }> {
  const { data, error } = await supabase
    .from('assessments')
    .select('*')
    .eq('client_id', clientId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  return { data, error: error as Error | null };
}

export async function createAssessment(
  clientId: string,
  input: AssessmentInput
): Promise<{ data: Assessment | null; error: Error | null }> {
  const result = calculateAssessment(input);
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { data: null, error: new Error('User not authenticated') };
  }

  const assessment: AssessmentInsert = {
    client_id: clientId,
    professional_id: user.id,
    sex: input.sex,
    age: input.age,
    weight: input.weight,
    height: input.height,
    protocol: input.protocol,
    formula: input.formula,
    folds: input.folds as any,
    body_fat_percentage: result.bodyFat,
    classification: result.classification.band,
    fat_mass: result.fatMass,
    lean_mass: result.leanMass,
    bmi: result.bmi,
    density: result.density,
    sum_folds: result.sumFolds,
  };

  const { data, error } = await supabase
    .from('assessments')
    .insert(assessment)
    .select()
    .single();
  return { data, error: error as Error | null };
}

export async function deleteAssessment(id: string): Promise<{ error: Error | null }> {
  const { error } = await supabase.from('assessments').delete().eq('id', id);
  return { error: error as Error | null };
}

// Profile
export async function getProfile(): Promise<{ data: Profile | null; error: Error | null }> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: new Error('Not authenticated') };

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();
  return { data, error: error as Error | null };
}

export async function updateProfile(updates: Partial<Profile>): Promise<{ data: Profile | null; error: Error | null }> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: new Error('Not authenticated') };

  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', user.id)
    .select()
    .single();
  return { data, error: error as Error | null };
}

export async function getProfileStats(): Promise<{ data: { clientCount: number; assessmentCount: number } | null; error: Error | null }> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: new Error('Not authenticated') };

  const [clientsResult, assessmentsResult] = await Promise.all([
    supabase.from('clients').select('id', { count: 'exact', head: true }).eq('professional_id', user.id),
    supabase.from('assessments').select('id', { count: 'exact', head: true }).eq('professional_id', user.id),
  ]);

  if (clientsResult.error || assessmentsResult.error) {
    return { data: null, error: new Error('Erro ao carregar estatísticas') };
  }

  return {
    data: {
      clientCount: clientsResult.count ?? 0,
      assessmentCount: assessmentsResult.count ?? 0,
    },
    error: null,
  };
}
