import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { seo } from '../lib/seo';
import { useEffect, useState } from 'react';
import { resetPassword, updatePassword, getSession } from '../lib/auth';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/Card';

export const Route = createFileRoute('/reset-password')({
  head: () =>
    seo({
      title: 'Redefinir senha | Dobra',
      description: 'Redefina a senha da sua conta Dobra.',
      path: '/reset-password',
      noindex: true,
    }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [isRecovery, setIsRecovery] = useState(false);
  const [checking, setChecking] = useState(true);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getSession().then(({ data }) => {
      setIsRecovery(!!data.session);
      setChecking(false);
    });
  }, []);

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    const { error } = await resetPassword(email);
    setLoading(false);
    if (error) {
      setError(error.message);
    } else {
      setMessage('Enviamos um link de redefinição para o seu e-mail.');
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    if (password !== confirmPassword) {
      setError('As senhas não conferem.');
      return;
    }
    setLoading(true);
    const { error } = await updatePassword(password);
    setLoading(false);
    if (error) {
      setError(error.message);
    } else {
      setMessage('Senha atualizada com sucesso.');
      setTimeout(() => navigate({ to: '/login' }), 1500);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ivory">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-ivory px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-primary" style={{ fontFamily: 'var(--font-display)' }}>
            Dobra
          </CardTitle>
          <CardDescription>
            {isRecovery ? 'Defina sua nova senha' : 'Recupere sua senha'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isRecovery ? (
            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <Input
                label="Nova senha"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                autoComplete="new-password"
              />
              <Input
                label="Confirmar senha"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                autoComplete="new-password"
              />
              {error && (
                <div className="text-sm text-band-high text-center" role="alert">
                  {error}
                </div>
              )}
              {message && (
                <div className="text-sm text-band-ideal text-center" role="status">
                  {message}
                </div>
              )}
              <Button type="submit" className="w-full" size="lg" loading={loading}>
                Atualizar senha
              </Button>
            </form>
          ) : (
            <form onSubmit={handleRequestReset} className="space-y-4">
              <Input
                label="E-mail"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
              {error && (
                <div className="text-sm text-band-high text-center" role="alert">
                  {error}
                </div>
              )}
              {message && (
                <div className="text-sm text-band-ideal text-center" role="status">
                  {message}
                </div>
              )}
              <Button type="submit" className="w-full" size="lg" loading={loading}>
                Enviar link de redefinição
              </Button>
            </form>
          )}
        </CardContent>
        <div className="pb-6 text-center">
          <Link to="/login" className="text-sm text-primary hover:underline font-medium">
            Voltar para o login
          </Link>
        </div>
      </Card>
    </div>
  );
}
