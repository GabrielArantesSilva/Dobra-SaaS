import { defineConfig } from 'vitest/config';

// Config própria para os testes não herdarem o pipeline de build da app —
// sem isso o vitest carrega o plugin React e quebra no interop CJS.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
