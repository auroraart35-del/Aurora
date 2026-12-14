<!-- generated-by: gsd-doc-writer -->

# Aurora Coletivo

Site institucional do **Aurora Coletivo** — coletivo de arte anônimo, digital, publicado como jornal semanal (textos em português BR). É um site estático puro em [Astro](https://astro.build) 7 (nenhum framework de cliente; todo script é JavaScript vanilla). O build gera 12 páginas HTML + `dist/rss.xml` + assets em `/_astro/`. Hospedagem primária: Vercel em `https://www.ligaurora.com.br` (base `/`); espelho no GitHub Pages via GitHub Actions.

## O que o site tem

- **Publicações** (`/publicacoes/` + leitor `/publicacoes/<slug>/`) — textos vindos do Substack, importados no deploy
- **Ensaios** (`/ensaios/<slug>/`) — coleção de markdown editada no CMS
- **Edições** (`/edicoes/` + `/edicoes/<slug>/`) — cadernos temáticos que agrupam textos
- **Acervo** (`/acervo/`) — semanas de indicações arquivadas
- **Rádio Aurora** — player fixo no shell: 144 faixas, canais gen z / millennials
- **Leitor** — ferramentas de leitura embutidas nos leitores (citação por seleção, notas laterais)
- **Tema claro/escuro** com toggle no rodapé, **RSS**, contador de visitantes estilo Anos2000
- Regras de render mobile-first (imagens, filtros, view transitions)

## Requirements

- Node.js `>= 22.23.4` (`package.json` → `engines`); CI usa Node 22
- npm (lockfile: `package-lock.json`)
- O build local não precisa de nenhuma variável de ambiente, credencial ou serviço externo

## Installation

```bash
npm ci
```

## Quick start

1. Instalar dependências: `npm ci`
2. Subir o dev server: `npm run dev`
3. Abrir a URL que o Astro imprime (padrão: `http://localhost:4321`)
4. Build de produção: `npm run build` → saída 100% estática em `dist/` (12 HTML + `rss.xml`)

> Convenção de dev do repo (`AGENTS.md`): server em background com `astro dev --background`, gerenciado com `astro dev stop` / `astro dev status` / `astro dev logs`.

## Commands

| Command           | Action                                        |
| :---------------- | :-------------------------------------------- |
| `npm run dev`     | Dev server local                              |
| `npm run build`   | Build estático para `./dist/`                 |
| `npm run preview` | Pré-visualização do build                     |
| `npm run astro …` | CLI do Astro (ex.: `npm run astro -- check`)  |

Não há script de teste, lint ou format — a verificação do projeto é o build (`npm run build`) somado à conferência manual no navegador.

## Where content comes from

Três fontes alimentam o site:

1. **Substack** — `scripts/substack.mjs` roda no CI a cada 6 h (cron `17 */6 * * *` do `deploy.yml`), lê o RSS de `https://orgaoaurora.substack.com/feed` (com fallback via proxy público `api.allorigins.win`), sanea o HTML com `sanitize-html`, faz merge por id e escreve `src/data/substack.json`; o workflow commita o arquivo quando há textos novos. Se o feed falhar, o script emite `::warning::` e sai `0` — o deploy continua com os textos anteriores.
2. **Pages CMS** — editor em navegador, git-based, configurado por `.pages.yml`: 10 coleções, sendo 9 que escrevem JSON direto em `src/data/` (`site`, `sobre`, `contato`, `indicacoes`, `muertos`, `datelines`, `faixa`, `edicoes`, `edicoes_lista`) e 1 de markdown (`ensaios` → `src/content/ensaios/`). Uploads de mídia vão para `public/uploads/` e são servidos em `/uploads`. Toda edição chega como commit em `main` e dispara o rebuild.
3. **Coleção `ensaios`** — markdown com frontmatter YAML em `src/content/ensaios/` (4 entradas hoje), schema Zod em `src/content.config.ts`. No `.pages.yml`, campos de corpo usam `type: rich-text` — o tipo `markdown` não existe no Pages CMS e invalida a configuração inteira.

As indicações semanais também têm pipeline próprio: `arquivar-indicacoes.yml` roda `scripts/arquivar-indicacoes.mjs` (segundas 08:00 UTC + push em `src/data/indicacoes.json`) e arquiva a semana anterior em `src/data/indicacoes_acervo.json`.

### Data layer

Todo conteúdo passa por um único ponto de troca, `src/data/site.js`: faz merge de `site.json` + `substack.json` + `edicoes_lista.json` e exporta `site` e `posts`. Enquanto `src/data/substack.json` está vazio, `posts` são as amostras etiquetadas **AMOSTRA** definidas no próprio módulo (e as páginas exibem o aviso de amostra); quando o feed enche, viram os textos reais normalizados — as páginas não mudam. `src/data/ensaios.js` (`getCatalogoEnsaios`, `getEdicoes`, `slugifyEdicao`) unifica a coleção + os posts num catálogo numerado, consumido pela home, pelos índices, pelos leitores e pelo RSS.

Para criar uma página nova, crie `src/pages/<nome>.astro` e envolva o conteúdo no layout único:

```astro
---
import Gazeta from '../layouts/Gazeta.astro';
const base = import.meta.env.BASE_URL;
---
<Gazeta title="Nome da página" desc="Descrição curta.">
  <!-- page content -->
</Gazeta>
```

Monte todo link interno a partir de `import.meta.env.BASE_URL` — nunca hardcode caminhos raiz-absolutos. O espelho do GitHub Pages é servido no domínio customizado na raiz (via `public/CNAME` no artefato do deploy), assim como a Vercel; o antigo prefixo `/Aurora/` não existe mais.

### Radio Aurora

A lista vive em `src/data/radio.json`: 144 faixas — 121 servidas do bucket público Cloudflare R2 (`https://pub-…r2.dev/*.mp3`) e 23 MP3 locais em `public/audio/`. O player em `src/layouts/Gazeta.astro` filtra pelos canais `genz` / `millennials` e monta fila aleatória sem repetição até zerar; canal e volume ficam em localStorage (`aurora_radio_canal`, `aurora_radio_vol`), fila e posição em sessionStorage. Faixas novas vão para o R2 — não para `public/` (que já tem 85 MB em MP3 no git). As credenciais de upload (Wrangler/R2) existem apenas como variáveis de ambiente do operador, nunca no repo.

### Tema, contador, RSS

- `src/styles/gazeta.css` (767 linhas, importado uma única vez pelo shell): tema automático por `prefers-color-scheme`, com override manual `claro`/`escuro` persistido em localStorage `aurora_tema`. Escuro: fundo `#120033`, tinta `#edebe7`.
- `src/components/Anos2000.astro`: contador de visitantes [Abacus](https://abacus.jasoncameron.dev) (registro `ligaurora.com.br/visitantes2`), contado uma vez por sessão apenas no domínio oficial; `?dev=1` no navegador de dev evita contagem. O reset é o workflow `zerar-contador.yml`, disparado pelo botão do CMS, autenticado pelo secret `ABACUS_ADMIN_KEY` (o valor jamais aparece no repo nem nos logs).
- `src/pages/rss.xml.js` gera `dist/rss.xml` a partir do catálogo; o link RSS está no `<head>` e no rodapé de todas as páginas.

### Mobile-first

Regras fixas do projeto: os filtros SVG de textura de jornal (`#print-fx`) são desligados em touch (`(pointer: coarse), (max-width: 680px)`); o shell desativa `document.startViewTransition` em WebKit/Apple antes do `<ClientRouter fallback="swap" />`; nenhuma imagem raster passa de 400 KB (`node scripts/optimize-images.mjs`, qualidade 84, heróis a 1600w); imagens em markdown dos ensaios ganham `loading="lazy"` + dimensões intrínsecas (`node scripts/md-img-lazy.mjs`). Os dois scripts são manuais — rode-os após adicionar imagens e commite o resultado.

## Project structure

```text
.
├── astro.config.mjs              # só o site canônico (https://www.ligaurora.com.br); base vem da hospedagem
├── .pages.yml                    # Pages CMS: mídia, ação zerar-contador, 10 coleções
├── .github/workflows/            # deploy.yml · arquivar-indicacoes.yml · zerar-contador.yml
├── scripts/                      # 4 scripts Node de conteúdo/payload (substack · arquivar-indicacoes · optimize-images · md-img-lazy)
├── src/
│   ├── content.config.ts         # schema Zod da coleção ensaios
│   ├── content/ensaios/          # 4 ensaios em markdown (frontmatter YAML)
│   ├── data/                     # 12 JSON stores + site.js (ponto de troca) + ensaios.js (catálogo)
│   ├── layouts/Gazeta.astro      # layout único: nav, rádio, marquee, rodapé, tema, transitions
│   ├── components/               # LeitorTools · Amanhecer · Anos2000 · Cursor · AustroBoros
│   ├── pages/                    # 9 rotas .astro + rss.xml.js (index, publicacoes, ensaios, edicoes, acervo, contato, 404)
│   ├── assets/img/               # 3 JPEGs de capa processados pelo Astro
│   └── styles/                   # gazeta.css (único) + fonts/ (4 woff2 self-hosted)
├── public/                       # copiado verbatim para dist/: audio/ (23 MP3), uploads/ (46 arquivos), CNAME, favicons
└── docs/                         # docs do projeto + ensaio editorial do dono
```

## Deployment

1. **GitHub Actions** (`.github/workflows/deploy.yml`): em push à `main`, `workflow_dispatch` e a cada 6 h — `npm ci` → `node scripts/substack.mjs` → commit bot dos textos novos → `npm run build` (Node 22, sem override de env) → `actions/upload-pages-artifact` → `actions/deploy-pages` no GitHub Pages. `public/CNAME` (`www.ligaurora.com.br`) vai junto no artefato.
2. **Vercel**: hospedagem primária em `https://www.ligaurora.com.br`, base `/`, preset padrão do Astro (não há `vercel.json` no repo); a URL canônica vem de `astro.config.mjs`.
3. **Outros workflows**: `arquivar-indicacoes.yml` (segundas 08:00 UTC + push em `src/data/indicacoes.json`) arquiva a semana anterior em `src/data/indicacoes_acervo.json`, consumido por `/acervo/`; `zerar-contador.yml` zera o contador Abacus sob o secret `ABACUS_ADMIN_KEY`.

Nenhum segredo vive no repo: sem arquivos `.env`; o build não lê variável de ambiente. Segredo existente: `ABACUS_ADMIN_KEY` (secret do GitHub Actions).

O site publicado em `https://www.ligaurora.com.br` (Vercel) e no espelho do GitHub Pages do repo `auroraart35-del/Aurora` não é verificável a partir do código do repo. <!-- VERIFY: hosting dos dois hosts: projeto Vercel ligado ao repo e site de Pages publicado a partir do workflow -->

## Docs relacionadas

`docs/GETTING-STARTED.md` · `docs/DEVELOPMENT.md` · `docs/ARCHITECTURE.md` · `docs/CONFIGURATION.md` · `docs/DEPLOYMENT.md` · `docs/TESTING.md`

## License

Projeto privado — sem arquivo de licença.

*Atualizado em 2026-12-13 (HEAD `37ffb1b`).*
