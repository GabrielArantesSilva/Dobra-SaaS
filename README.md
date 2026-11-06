# Dobra SaaS — Avaliação de Composição Corporal & Dobras Cutâneas

<div align="center">

[![React 19](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev)
[![TanStack Start](https://img.shields.io/badge/TanStack_Start-FF4154?style=for-the-badge&logo=react-query&logoColor=white)](https://tanstack.com/start)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Supabase](https://img.shields.io/badge/Supabase_Postgres-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS_v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![Vitest](https://img.shields.io/badge/Vitest-729B1B?style=for-the-badge&logo=vitest&logoColor=FCC72B)](https://vitest.dev)
[![Zod](https://img.shields.io/badge/Zod_Validation-3E67B1?style=for-the-badge&logo=zod&logoColor=white)](https://zod.dev)

<p align="center">
  <strong>Plataforma clínica para nutricionistas, médicos e profissionais de educação física</strong><br>
  Domínio estritamente tipado, 3 protocolos científicos, 10 pontos anatômicos e segregação de dados via Supabase RLS.
</p>

</div>

---

## 🎯 Motivo da Criação

No acompanhamento físico e nutricional, a medição de dobras cutâneas (adipometria) é o padrão de ouro para clínicas que não dispõem de DEXA ou bioimpedância hospitalar. No entanto, o mercado ainda é dominado por:
- **Planilhas Excel quebradas**: fórmulas copiadas sem fonte, erros de arredondamento e divergências entre cálculos de sexo/idade.
- **Softwares legados desktop**: interfaces obsoletas dos anos 2000, presas ao Windows, sem backup em nuvem e lentas.
- **Fórmulas sem base científica**: ferramentas comerciais que inventam faixas de gordura corporal sem referência primária na literatura médica.

O **Dobra SaaS** nasceu para ser um **motor de cálculo matemático auditável e de alta precisão**, oferecendo aos profissionais de saúde uma aplicação web moderna, segura e com rigor metodológico.

---

## 💡 O que Soluciona

| Gargalo Clínico | Solução do Dobra SaaS |
| :--- | :--- |
| **Divergência entre fórmulas e tabelas** | Domínio tipado (`src/lib/bodyfat.ts`) com fonte única para cada classificação. Impossível haver divergência entre a tela e o relatório impresso. |
| **Uso de equações sem evidência** | O seletor de protocolo alerta explicitamente quando uma fórmula não possui fonte primária peer-reviewed confirmada. |
| **Vazamento de dados médicos (LGPD)** | Segregação estrita multi-tenant através de **Row Level Security (RLS)** direto no PostgreSQL do Supabase. |
| **Cálculo lento durante a consulta** | Reatividade instantânea com TanStack Start e React 19, calculando densidade e percentual conforme as medidas são inseridas. |

---

## 🔬 Protocolos & Fórmulas Suportadas

O sistema modela matematicamente:

### 1. Protocolos de Dobras Cutâneas
- **Jackson & Pollock 3 Dobras** (Homens: Peitoral, Abdômen, Coxa; Mulheres: Tríceps, Suprailíaca, Coxa).
- **Jackson & Pollock 7 Dobras** (Peitoral, Axilar Média, Tríceps, Subescapular, Abdômen, Suprailíaca, Coxa).
- **Durnin & Womersley 4 Dobras** (Bíceps, Tríceps, Subescapular, Suprailíaca).

### 2. Equações de Conversão de Densidade para Gordura (%G)
- **Siri (1961)**: `%G = (4.95 / D - 4.50) * 100`
- **Brozek et al. (1963)**: `%G = (4.57 / D - 4.142) * 100`
- **Behnke & Wilmore (1974)**: Conversões específicas para atletas.

---

## 🏗️ Arquitetura & Engenharia

```mermaid
flowchart TD
    A[Profissional de Saúde] --> B[TanStack Start SSR / React 19]
    B --> C[TanStack Router: Rotas Tipadas]
    B --> D[src/lib/bodyfat.ts: Domínio Puro]
    D --> E[Validação Zod de Medidas Anatômicas]
    D --> F[Suíte de Testes Matemáticos Vitest]
    B --> G[Supabase Client]
    G --> H[PostgreSQL com Row Level Security]
    H --> I[Políticas RLS por tenant/user_id]
```

1. **Domínio Matemático Puro & Testado (`src/lib/bodyfat.ts`)**:
   - Zero dependências de framework dentro das funções de cálculo.
   - Suíte exaustiva de testes automatizados com Vitest garantindo precisão decimal contra estudos clássicos de Jackson, Pollock e Durnin.
2. **TanStack Start (Full Stack React 19)**:
   - SSR de alto desempenho com hidratação instantânea.
   - Rotas tipadas com validação de parâmetros de busca (`clientId`) geradas automaticamente pelo compilador.
3. **Isolamento de Dados Médicos (Multi-Tenant RLS)**:
   - Políticas no nível de linha (`tenant_id = auth.uid()`) garantem que uma clínica jamais acesse fichas e histórico de medições de outra.

---

## 🛠️ Stack Tecnológica

- **Frontend & SSR**: TanStack Start, React 19, TanStack Router, TanStack Query.
- **Linguagem**: TypeScript com validação de schemas em Zod.
- **Banco de Dados & Auth**: Supabase (PostgreSQL 15 com RLS e Triggers).
- **Estilização**: Tailwind CSS v4, Lucide Icons, Recharts.
- **Testes**: Vitest, React Testing Library.

---

## 🚀 Setup & Execução Local

```bash
# 1. Clone o repositório
git clone https://github.com/GabrielArantesSilva/Dobra-SaaS.git
cd Dobra-SaaS

# 2. Instale as dependências
pnpm install

# 3. Configure as variáveis de ambiente
cp .env.example .env
# Preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY

# 4. Aplique o schema e as políticas de RLS
# Execute supabase/schema.sql no SQL Editor do seu projeto Supabase

# 5. Inicie o servidor local
pnpm run dev
# Acesse: http://localhost:3000
```

---

## 🧪 Scripts de Engenharia

| Comando | Descrição |
| :--- | :--- |
| `pnpm run dev` | Inicia o servidor local na porta 3000 |
| `pnpm run build` | Compila o build de produção |
| `pnpm vitest run` | Executa os testes unitários do motor de cálculo |
| `pnpm tsc --noEmit` | Validação de tipos do TypeScript |
| `pnpm run generate-routes` | Regenera a árvore de rotas tipadas |

---

## 👨‍💻 Autor

- **Gabriel Arantes Silva** — Engenheiro Full Stack
- **Portfólio:** [https://gabrielarantessilva.com](https://gabrielarantessilva.com)
