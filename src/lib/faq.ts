/**
 * Fonte única do FAQ da landing.
 *
 * O mesmo texto alimenta a seção visível e o JSON-LD de FAQPage. O Google
 * exige que o structured data corresponda ao conteúdo visível na página —
 * manter os dois derivados daqui evita que divirjam.
 */
export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'O que é a medição de dobras cutâneas?',
    answer:
      'É uma técnica de avaliação da composição corporal que mede a espessura da camada de gordura sob a pele com um adipômetro. A soma das dobras entra numa equação de densidade corporal, que depois é convertida em percentual de gordura.',
  },
  {
    question: 'Qual protocolo escolher: Jackson/Pollock 3, 7 dobras ou Durnin/Womersley?',
    answer:
      'O Jackson/Pollock de 3 dobras é o mais rápido e costuma bastar para acompanhamento de rotina. O de 7 dobras amostra mais regiões do corpo. O Durnin/Womersley usa 4 dobras concentradas no braço e no tronco e é um clássico da literatura. O mais importante é manter o mesmo protocolo entre as avaliações de um mesmo aluno: resultados de protocolos diferentes não são comparáveis entre si.',
  },
  {
    question: 'Quais dobras são medidas no protocolo Jackson/Pollock de 3 dobras?',
    answer:
      'Em homens, peitoral, abdominal e coxa. Em mulheres, tríceps, supra-ilíaca e coxa. O protocolo usa pontos diferentes por sexo porque a distribuição da gordura corporal difere.',
  },
  {
    question: 'Qual a diferença entre as fórmulas de Siri, Brozek e Behnke?',
    answer:
      'As três convertem densidade corporal em percentual de gordura e diferem apenas nos coeficientes. Siri (1961) é a mais usada. Brozek et al. (1963) parte de um corpo de referência e tende a divergir um pouco nos extremos. Behnke (1942) é a mais antiga e, nesta calculadora, vem acompanhada de um aviso: o coeficiente ainda não foi conferido contra a fonte primária.',
  },
  {
    question: 'Qual o percentual de gordura corporal considerado ideal?',
    answer:
      'Esta calculadora usa como referência a faixa de 10% a 15% para homens e de 20% a 25% para mulheres. Abaixo disso o resultado é classificado como baixo; acima, como sobrepeso até 25% nos homens e até 39% nas mulheres, e elevado a partir daí. Faixas de referência variam conforme a fonte, a idade e o nível de treino do avaliado, então o número deve ser lido junto do contexto, nunca isolado.',
  },
  {
    question: 'Preciso de adipômetro para usar a calculadora?',
    answer:
      'Sim. As dobras são medidas com um adipômetro, também chamado de plicômetro ou compasso. Pela natureza da técnica a medição precisa ser feita por outra pessoa — não é possível medir as próprias dobras com precisão.',
  },
  {
    question: 'A calculadora é gratuita?',
    answer:
      'Sim, o cálculo é aberto e não exige cadastro. A conta serve para salvar as avaliações e acompanhar a evolução de cada aluno ao longo do tempo.',
  },
];
