import { createRootRoute, Outlet, Scripts } from '@tanstack/react-router';
import { AuthProvider } from '../hooks/useAuth';
import '../styles.css';

function RootLayout() {
  return (
    <html lang="pt-BR">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Dobra - Avaliação Corporal</title>
      </head>
      <body className="min-h-screen bg-gray-50">
        <AuthProvider>
          <Outlet />
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  );
}

export const Route = createRootRoute({
  component: RootLayout,
});
