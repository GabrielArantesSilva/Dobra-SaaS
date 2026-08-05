import { useState } from 'react';
import { useNavigate, Link } from '@tanstack/react-router';
import { LogIn, Calculator } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { Button } from './Button';
import { Input } from './Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from './Card';

interface LoginGateProps {
  open: boolean;
  onClose: () => void;
}

export function LoginGate({ open, onClose }: LoginGateProps) {
  const navigate = useNavigate();
  const { signIn, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const { error } = await signIn(email, password);
    if (error) {
      setError(error.message);
    } else {
      navigate({ to: '/avaliacao/nova' });
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-onix/50" onClick={onClose} />
      <Card className="w-full max-w-md relative">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
            <LogIn className="h-5 w-5 text-primary" />
          </div>
          <CardTitle className="text-xl font-bold text-primary" style={{ fontFamily: 'var(--font-display)' }}>
            Dobra
          </CardTitle>
          <CardDescription>Entre na sua conta para salvar</CardDescription>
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
              Entrar e salvar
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
            <Button variant="ghost" className="gap-2 text-ink-400" onClick={onClose}>
              <Calculator className="h-4 w-4" />
              Continuar calculando sem salvar
            </Button>
          </Link>
          <p className="text-xs text-ink-300 text-center">
            Cadastro temporariamente indisponível
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
