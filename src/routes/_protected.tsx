import { createFileRoute, Outlet, Link, useNavigate, useMatches } from '@tanstack/react-router';
import { seo } from '../lib/seo';
import { useAuth } from '../hooks/useAuth';
import { useEffect } from 'react';
import { Button } from '../components/Button';
import { cn } from '../utils/cn';
import { LayoutDashboard, Users, ClipboardList, User, LogOut } from 'lucide-react';

export const Route = createFileRoute('/_protected')({
  head: () =>
    seo({
      title: 'Painel | Dobra',
      description: 'Área restrita do profissional.',
      path: '/',
      noindex: true,
    }),
  component: ProtectedLayout,
});

const navigation = [
  { name: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { name: 'Alunos', to: '/clientes', icon: Users },
  { name: 'Nova Avaliação', to: '/avaliacao/nova', icon: ClipboardList },
] as const;

const bottomNav = [
  { name: 'Painel', to: '/dashboard', icon: LayoutDashboard },
  { name: 'Avaliados', to: '/clientes', icon: Users },
  { name: 'Nova', to: '/avaliacao/nova', icon: ClipboardList },
  { name: 'Perfil', to: '/profile', icon: User },
] as const;

function ProtectedLayout() {
  const { user, signOut, loading } = useAuth();
  const navigate = useNavigate();
  const matches = useMatches();

  useEffect(() => {
    if (!loading && !user) {
      navigate({ to: '/login' });
    }
  }, [user, loading, navigate]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ivory">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  const currentPath = matches[matches.length - 1]?.pathname ?? '/dashboard';

  return (
    <div className="min-h-screen bg-ivory">
      {/* Desktop header */}
      <header className="hidden md:block bg-white border-b border-line-light sticky top-0 z-40">
        <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Global">
          <div className="flex h-14 items-center justify-between">
            <div className="flex items-center gap-8">
              <Link to="/dashboard" className="text-xl font-bold text-primary" style={{ fontFamily: 'var(--font-display)' }}>
                Dobra
              </Link>
              <div className="flex items-center gap-1">
                {navigation.map((item) => (
                  <Link
                    key={item.name}
                    to={item.to}
                    search={item.to === '/avaliacao/nova' ? { reset: true } : undefined}
                    className={cn(
                      'px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                      currentPath === item.to
                        ? 'bg-primary/10 text-primary'
                        : 'text-ink-500 hover:bg-paper hover:text-onix'
                    )}
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/profile">
                <Button variant="ghost" size="sm">
                  <User className="mr-2 h-4 w-4" />
                  Perfil
                </Button>
              </Link>
              <span className="text-sm text-ink-400">{user.email}</span>
              <Button variant="ghost" size="sm" onClick={() => signOut()}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </nav>
      </header>

      {/* Main content */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-6">
        <Outlet />
      </main>

      {/* Mobile bottom nav — 3 abas */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-line-light z-40"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
        <div className="flex items-center justify-around h-14">
          {bottomNav.map((item) => {
            const isActive = currentPath === item.to || currentPath.startsWith(item.to + '/');
            return (
              <Link
                key={item.name}
                to={item.to}
                search={item.to === '/avaliacao/nova' ? { reset: true } : undefined}
                className={cn(
                  'flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-colors min-w-[56px]',
                  isActive ? 'text-primary' : 'text-ink-400'
                )}
              >
                <item.icon className="h-5 w-5" />
                <span className="text-[10px] font-semibold">{item.name}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
