# Dobra SaaS

Aplicação de avaliação corporal para profissionais de saúde. Calcula percentual
de gordura por dobras cutâneas (Jackson/Pollock 3 e 7 dobras, Durnin/Womersley 4
dobras) com fórmulas Siri, Brozek e Behnke.

## Stack

- TanStack Start (React 19 + Vite)
- TanStack Router + TanStack Query
- Tailwind CSS v4
- Supabase (Auth + Postgres com RLS)
- Vitest

## Setup

1. Instale as dependências:

   ```bash
   pnpm install
   ```

2. Configure as variáveis de ambiente em `.env` (veja `.env.example`):

   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   VITE_APP_URL=http://localhost:3000
   ```

3. Aplique o schema no Supabase: execute `supabase/schema.sql` no SQL Editor.

4. Rode o app:

   ```bash
   pnpm run dev
   ```

## Scripts

```bash
pnpm run dev        # servidor de desenvolvimento (porta 3000)
pnpm run build      # build de produção
pnpm run generate-routes  # regenera src/routeTree.gen.ts
pnpm vitest run     # testes (bodyfat)
pnpm tsc --noEmit   # typecheck
```

## Estrutura

- `src/lib/bodyfat.ts` — cálculos e classificação de composição corporal
- `src/lib/data.ts` — acesso a dados via Supabase
- `src/routes/_protected/` — rotas autenticadas (dashboard, alunos, avaliação)
- `supabase/schema.sql` — tabelas, RLS, triggers e função de novo usuário
