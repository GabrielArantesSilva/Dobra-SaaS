import { createFileRoute, Link } from '@tanstack/react-router';
import { Check, Calculator, Zap, Crown } from 'lucide-react';
import { Button } from '../../components/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/Card';

export const Route = createFileRoute('/_protected/planos')({
  component: PlanosPage,
});

const plans = [
  {
    id: 'monthly',
    name: 'Mensal',
    price: 'R$ --',
    period: '/mês',
    description: 'Ideal para começar',
    icon: Calculator,
    features: [
      'Cálculos ilimitados',
      'Até 20 alunos',
      'Histórico de avaliações',
      'Relatórios básicos',
    ],
    cta: 'Começar agora',
    popular: false,
  },
  {
    id: 'yearly',
    name: 'Anual',
    price: 'R$ --',
    period: '/mês',
    description: 'Economia anual',
    icon: Zap,
    features: [
      'Tudo do plano Mensal',
      'Alunos ilimitados',
      'Relatórios avançados',
      'Suporte prioritário',
    ],
    cta: 'Assinar anual',
    popular: true,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 'R$ --',
    period: '/mês',
    description: 'Para profissionais e clínicas',
    icon: Crown,
    features: [
      'Tudo do plano Anual',
      'Multi-profissional',
      'API de integração',
      'Branding personalizado',
      'Suporte dedicado',
    ],
    cta: 'Falar com vendas',
    popular: false,
  },
];

function PlanosPage() {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-onix" style={{ fontFamily: 'var(--font-display)' }}>Planos</h1>
        <p className="mt-2 text-ink-400 max-w-xl mx-auto text-sm">
          Escolha o plano ideal para o seu negócio. Todos incluem avaliação
          corporal por dobras cutâneas com fórmulas cientificamente validadas.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {plans.map((plan) => (
          <Card
            key={plan.id}
            className={plan.popular ? 'border-2 border-primary shadow-[0_8px_24px_-12px_rgba(12,126,84,0.35)] relative' : ''}
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="bg-primary text-white text-xs font-semibold px-3 py-1 rounded-full">
                  Mais popular
                </span>
              </div>
            )}
            <CardHeader className="text-center">
              <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
                <plan.icon className="h-5 w-5 text-primary" />
              </div>
              <CardTitle>{plan.name}</CardTitle>
              <CardDescription>{plan.description}</CardDescription>
              <div className="mt-4">
                <span className="text-3xl font-bold text-onix" style={{ fontFamily: 'var(--font-mono)' }}>{plan.price}</span>
                <span className="text-sm text-ink-400">{plan.period}</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm text-ink-500">{feature}</span>
                  </li>
                ))}
              </ul>
              <Button
                className="w-full"
                variant={plan.popular ? 'primary' : 'outline'}
                size="lg"
              >
                {plan.cta}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="text-center text-sm text-ink-400 space-y-2">
        <p>
          Todos os planos incluem 7 dias de garantia de satisfação.
          Cancele a qualquer momento.
        </p>
        <p>
          Precisa de algo personalizado?{' '}
          <Link to="/profile" className="text-primary hover:underline font-medium">
            Fale conosco
          </Link>
        </p>
      </div>
    </div>
  );
}
