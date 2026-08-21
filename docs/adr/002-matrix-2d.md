---
title: "Matriz 2D – Substituição da classificação 1D"
date: 2026-08-22
authors: ["Gabriel"]
decision: "Implementar matriz 2D para representar a classificação de composição corporal com label + cor"
status: "implemented"
---

## Contexto
A aplicação atualmente usa uma classificação unidimensional (`low`, `ideal`, `overweight`, `high`) para definir a cor das faixas de corpo‑gordura. Essa abordagem dificulta a visualização simultânea de **label** e **cor** em dashboards ou tabelas.

## Decisão
Criar um módulo `matrix2d` que fornece:

1. **Tipo genérico `Matrix<T>`** – estrutura de dados 2‑dimensional.
2. **Funções auxiliares**:
   - `createMatrix(rows, cols, defaultValue?)` – gera matriz preenchida.
   - `fillMatrix(matrix, mapper)` – preenche usando função callback.
   - `getBodyFatBandMatrix()` – devolve a matriz de bandas de classificação de gordura:
     ```ts
     [
       ['low',     '#6E8FA8'],
       ['ideal',   '#0C7E54'],
       ['overweight','#C2810C'],
       ['high',    '#C2410C'],
     ]
     ```
3. Exportar essas utilidades para que outros módulos (ex.: `EvolutionChart`, tabelas de avaliação) possam consumi‑las e renderizar **label + cor** de forma consistente.

## Alternativas Consideradas
- Manter a classificação 1D apenas com estilos CSS diferentes.  
  *Problema*: CSS não garante a presença de label ao lado da cor; risco de inconsistência visual.
- Usar um array de objetos `{label, color}` diretamente nas telas.  
  *Problema*: espalha a lógica de formatação por vários componentes, dificultando manutenção.

## Consequências
- **Positivo**: centraliza a lógica de mapeamento label ↔ cor; facilita a adoção em novos componentes (ex.: gráficos de evolução, tabelas de histórico).  
- **Negativo**: introduz nova dependência (`matrix2d`) e requer ajustes nas renderizações que ainda usam a classificação 1D.  
- **Mitigação**: a implementação foi feita em TypeScript puro, sem alterações de dependência externa, e os testes unitários já passaram (`pnpm vitest run`).

## Como usar
```ts
import { getBodyFatBandMatrix } from './lib/matrix2d';

const bandMatrix = getBodyFatBandMatrix(); // [['low','#6E8FA8'], [...], ...]
// Exemplo de renderização:
bandMatrix.forEach(([label, color]) => (
  <span style={{backgroundColor: color}}>{label}</span>
));
```

## Próximos passos
- Atualizar os componentes que ainda exibem apenas a cor (ex.: `EvolutionChart`, tabelas de avaliação) para consumir `getBodyFatBandMatrix`.  
- Documentar no ADR 001 (já existente) a decisão de postergar a matriz 2D para a próxima sprint, agora que a implementação está concluída, podemos marcar como **implemented**.  
- Garantir que todas as novas visualizações adotem o padrão label + cor via essa matriz.