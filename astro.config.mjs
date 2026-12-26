// @ts-check
import { defineConfig } from 'astro/config';
import { cpSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// [teste/novo-ui] Preview da nova UI para aprovação: após o build, troca o
// conteúdo de dist/ pelo site estático em novo-ui/. Este hook só existe nesta
// branch de teste — o build do main não é afetado.
function novoUiPreview() {
  return {
    name: 'novo-ui-preview',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const destino = fileURLToPath(dir);
        const origem = fileURLToPath(new URL('novo-ui/', import.meta.url));
        rmSync(destino, { recursive: true, force: true });
        cpSync(origem, destino, { recursive: true });
        console.log('[novo-ui] dist/ substituído pelo preview estático de novo-ui/');
      },
    },
  };
}

export default defineConfig({
  site: 'https://www.ligaurora.com.br',
  integrations: [novoUiPreview()],
});
