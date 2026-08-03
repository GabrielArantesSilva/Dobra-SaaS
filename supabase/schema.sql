-- Dobra SaaS - Supabase Schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table (profissionais - the authenticated users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Clients table (alunos - no auth, owned by professional)
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  professional_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  birth_date DATE,
  sex TEXT NOT NULL CHECK (sex IN ('male', 'female')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;

-- Clients policies - professional owns their clients
CREATE POLICY "Professional can view own clients"
  ON clients FOR SELECT
  USING (professional_id = auth.uid());

CREATE POLICY "Professional can insert own clients"
  ON clients FOR INSERT
  WITH CHECK (professional_id = auth.uid());

CREATE POLICY "Professional can update own clients"
  ON clients FOR UPDATE
  USING (professional_id = auth.uid());

CREATE POLICY "Professional can delete own clients"
  ON clients FOR DELETE
  USING (professional_id = auth.uid());

-- Assessments table (avaliações)
CREATE TABLE assessments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  professional_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Input data
  sex TEXT NOT NULL CHECK (sex IN ('male', 'female')),
  age INTEGER NOT NULL,
  weight DECIMAL(5,2) NOT NULL, -- kg
  height INTEGER NOT NULL, -- cm
  protocol TEXT NOT NULL CHECK (protocol IN ('jp3', 'jp7', 'dw')),
  formula TEXT NOT NULL CHECK (formula IN ('siri', 'brozek', 'behnke')),
  folds JSONB NOT NULL, -- { "peitoral": 10, "abdominal": 20, ... }
  
  -- Calculated results
  body_fat_percentage DECIMAL(5,2) NOT NULL,
  classification TEXT NOT NULL CHECK (classification IN ('low', 'ideal', 'overweight', 'high')),
  fat_mass DECIMAL(5,2) NOT NULL,
  lean_mass DECIMAL(5,2) NOT NULL,
  bmi DECIMAL(5,2) NOT NULL,
  density DECIMAL(10,6) NOT NULL,
  sum_folds DECIMAL(6,2) NOT NULL,
  
  -- Metadata
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;

-- Assessments policies - professional owns assessments of their clients
CREATE POLICY "Professional can view assessments of own clients"
  ON assessments FOR SELECT
  USING (
    professional_id = auth.uid() AND
    client_id IN (SELECT id FROM clients WHERE professional_id = auth.uid())
  );

CREATE POLICY "Professional can insert assessments for own clients"
  ON assessments FOR INSERT
  WITH CHECK (
    professional_id = auth.uid() AND
    client_id IN (SELECT id FROM clients WHERE professional_id = auth.uid())
  );

CREATE POLICY "Professional can update assessments of own clients"
  ON assessments FOR UPDATE
  USING (
    professional_id = auth.uid() AND
    client_id IN (SELECT id FROM clients WHERE professional_id = auth.uid())
  );

CREATE POLICY "Professional can delete assessments of own clients"
  ON assessments FOR DELETE
  USING (
    professional_id = auth.uid() AND
    client_id IN (SELECT id FROM clients WHERE professional_id = auth.uid())
  );

-- Subscriptions table (planos/assinaturas)
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  professional_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  plan_id TEXT NOT NULL, -- 'monthly', 'yearly', etc.
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'canceled', 'past_due', 'trialing')),
  current_period_start TIMESTAMPTZ NOT NULL,
  current_period_end TIMESTAMPTZ NOT NULL,
  cancel_at_period_end BOOLEAN DEFAULT FALSE,
  payment_provider TEXT, -- 'stripe', 'mercadopago', etc.
  payment_provider_subscription_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- Subscriptions policies
CREATE POLICY "Professional can view own subscription"
  ON subscriptions FOR SELECT
  USING (professional_id = auth.uid());

CREATE POLICY "Professional can insert own subscription"
  ON subscriptions FOR INSERT
  WITH CHECK (professional_id = auth.uid());

CREATE POLICY "Professional can update own subscription"
  ON subscriptions FOR UPDATE
  USING (professional_id = auth.uid());

-- Indexes for performance
CREATE INDEX idx_clients_professional_id ON clients(professional_id);
CREATE INDEX idx_assessments_client_id ON assessments(client_id);
CREATE INDEX idx_assessments_professional_id ON assessments(professional_id);
CREATE INDEX idx_assessments_created_at ON assessments(created_at DESC);
CREATE INDEX idx_subscriptions_professional_id ON subscriptions(professional_id);

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_clients_updated_at BEFORE UPDATE ON clients
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_assessments_updated_at BEFORE UPDATE ON assessments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'avatar_url');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
