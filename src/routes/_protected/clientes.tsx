import { createFileRoute, Outlet } from '@tanstack/react-router';

export const Route = createFileRoute('/_protected/clientes')({
  component: ClientesLayout,
});

function ClientesLayout() {
  return <Outlet />;
}
