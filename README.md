# Aurora Coletivo

Sítio institucional do **Aurora Coletivo** — coletivo artístico anônimo e revista digital
experimentalista, arqueo-futurista. Três páginas: **início** (identidade/manifesto),
**publicações** (arquivo legível no próprio sítio) e **contato** (canal de e-mail).

- Design travado (owner-locked): tinta única sobre papel, disciplina de impressão, voz
  fria/técnica/críptica. Nenhuma nova direção visual sem decisão do dono.
- Conteúdo e canais saem de **um único ponto de troca**: `src/data/site.js`
  (`site` = configuração do canal; `posts` = arquivo; `mortos`/`picks`/`manifesto` =
  conteúdo editorial). As páginas não mudam quando o conteúdo fica real.
- Idioma: português (BR) apenas. Sem backend, sem banco de dados, sem trackers.

## Stack

- [Astro](https://astro.build) 7 (estático, uma dependência), sem framework de UI.
- Fontes locais em `src/styles/fonts/` (Arimo, Archivo Black).
- Deploy: GitHub Actions → GitHub Pages (`auroraart35-del/Aurora`, base `/Aurora/`;
  `ASTRO_BASE` é injetado pelo CI — ver `.github/workflows/deploy.yml`).

## Comandos

Todos da raiz do projeto:

| Comando           | Action                                           |
| :---------------- | :----------------------------------------------- |
| `npm install`     | Instala as dependências                          |
| `npm run dev`     | Servidor de desenvolvimento em `localhost:4321` |
| `npm run build`   | Build de produção em `./dist/`                   |
| `npm run preview` | Pré-visualiza o build localmente                 |

## Estrutura

```text
/
├── public/              # favicons e estáticos servidos como-is
├── src/
│   ├── data/site.js     # PONTO DE TROCA: site, posts, mortos, picks, manifesto
│   ├── layouts/         # Gazeta.astro (casca única: header, marquee, rodapé, script)
│   ├── pages/           # index, publicacoes (+ [slug] leitor), contato, 404
│   ├── styles/          # gazeta.css + fonts/
│   └── assets/img/      # imagens importadas (otimizadas pelo bundler)
└── .planning/           # documentação GSD (roadmap, requisitos, mapa do codebase)
```

## Documentação

- `.planning/PROJECT.md` — visão e restrições vinculantes.
- `.planning/REQUIREMENTS.md` — requisitos v1/v2.
- `.planning/codebase/` — mapa do codebase (arquitetura, convenções, preocupações).
- `PRODUCT.md` — regras de marca (voz, palavras proibidas, horários BRT).