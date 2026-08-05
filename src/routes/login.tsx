import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { seo } from '../lib/seo';
import { useState } from 'react';
import { Calculator } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/Card';

export const Route = createFileRoute('/login')({
  head: () =>
    seo({
      title: 'Entrar | Dobra',
      description: 'Acesse seu painel Dobra para gerenciar alunos e avaliações corporais.',
      path: '/login',
      noindex: true,
    }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { signIn, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const { error } = await signIn(email, password);
    if (error) setError(error.message);
    else navigate({ to: '/dashboard' });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-ivory px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-primary" style={{ fontFamily: 'var(--font-display)' }}>
            Dobra
          </CardTitle>
          <CardDescription>Entre na sua conta</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="E-mail"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
            <Input
              label="Senha"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              minLength={6}
            />
            {error && (
              <div className="text-sm text-band-high text-center" role="alert">
                {error}
              </div>
            )}
            <Button type="submit" className="w-full" size="lg" loading={loading}>
              Entrar
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col items-center gap-3">
          <Link to="/reset-password" className="text-sm text-primary hover:underline font-medium">
            Esqueci minha senha
          </Link>
          <div className="relative w-full">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-line-light" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-2 text-ink-300">ou</span>
            </div>
          </div>
          <Link to="/">
            <Button variant="outline" className="gap-2">
              <Calculator className="h-4 w-4" />
              Usar calculadora sem login
            </Button>
          </Link>
          <p className="text-xs text-ink-300 text-center mt-2">
            Cadastro temporariamente indisponível. Entre em contato para obter acesso.
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
