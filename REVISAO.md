# REVISÃO PENDENTE — branch `revisao/leitor-canonico`

> **Para qualquer pessoa — ou IA — que abrir este repo:** existe uma branch de
> revisão com alterações prontas e **não aprovadas**. Ela **não está no ar**
> (o deploy só dispara em push para `main`). Puxe, rode local, analise e só
> então aprove. Este arquivo é o guia; `AGENTS.md` avisa que ele existe.

## 1. Como rodar local

```bash
git fetch origin
git checkout revisao/leitor-canonico
npm ci                      # há dependências novas (see §3)
astro dev --background      # ou: npm run dev
# http://localhost:4321
```

Para conferir o build de produção (o que vai ao ar):

```bash
npm run build               # tem que terminar em "15 page(s) built / Complete!"
```

## 2. O que mudou

**Um só leitor, para todo texto.** Antes, post do Substack e ensaio tinham
caminhos de render diferentes. Agora os dois passam pelo mesmo componente e a
mesma folha de estilo:

- `src/components/LeitorArtigo.astro` *(novo)* — o shell único do artigo.
- `src/data/prosa.js` *(novo)* — o canonizador. É ele que torna uma folha
  suficiente: mapeia o que vier (divs sem classe do Substack, markdown do
  Pages CMS) para as classes de gancho `prosa-parada`, `prosa-titulo`,
  `prosa-citacao`, `prosa-lista`, `prosa-divisor`, `prosa-figa--*`,
  `prosa-legenda` e para o contrato de notas.
- `src/pages/publicacoes/[slug].astro` e `src/pages/ensaios/[...slug].astro`
  foram reescritas para passar por esse caminho.
- `docs/leitor.md` *(novo)* — as regras de escrita para quem publica texto.
  Quem escreve não escolhe template; escreve e o canonizador arruma.

**Contrato de notas.** `section[data-footnotes]` contém `h2` + `ol` + `li`,
com `sup > a[data-footnote-ref]` no texto e `a[data-footnote-backref]` na nota.
O título **"Notas" é o primeiro filho da seção** — o Substack entrega o rótulo
depois da lista, e o canonizador move. Se algum dia aparecer "Notas" *abaixo*
das notas, é regressão nesse ponto.

**Leitor mobile-first.** A folha de leitura tem `--medida-leitor: 30rem` e
abaixo de 1100px o texto e as caixas de chrome têm prumos separados (uma linha
vertical para texto, outra para caixas). O escape das caixas de chrome liga em
**552px**, não em 681px — o painel de 590px do owner ficava com duas linhas.

**Chrome do site** (vale para todas as páginas, não só o leitor):

- faixa de rodapé (`.marquee`) discretizada: fio de 1px, texto `--ink-dim`,
  120s, pontas esmaecidas para o texto não cortar no meio da palavra;
- telemetria do masthead some nas páginas de leitura (`body.page-leitura`);
- a barra `.pill` colapsa ao rolar para baixo e volta ao subir;
- dateline do masthead em uma linha só no telemóvel.

**Scraper** (`scripts/substack.mjs`): tags canônicas, regex de chrome do
Substack, imagens reescritas para a forma de CDN **sem token de sessão**
(`$s_!…!` expira), campos `link` e `imagem`, merge/sort por data e — se o feed
falhar — `::warning::` no log e `exit 0` (o site mantém os textos anteriores em
vez de quebrar o deploy).

**Pages CMS** (`.pages.yml`): vista e criação de ensaios, e
`settings.content.merge: true` — isso é o que carrega o front matter existente
em vez de sobrescrever. Não registrar nada sensível: `src/data/substack.json`
é dono do CI.

**Dependências novas** (`package.json`): `domhandler`, `htmlparser2`,
`dom-serializer`, `satteri`. Por isso o `npm ci` acima é obrigatório.

## 3. O que já foi verificado (não precisa refazer)

- `npm run build` verde — 15 páginas.
- 10 rotas × 6 larguras (320–736): nenhum overflow horizontal.
- Desktop 1280: 1 rail de notas, 5 notas, 5 referências, deltas
  `[0,0,0,0,0]` (nota ↔ referência alinhadas), rótulo "notas".
- Notas no telemóvel: título em cima, `margin-top` 44px, nenhum run colado
  (`Marcantonio)Artigo:` foi corrigido no canonizador).
- Telemetria invisível nos artigos e presente nas listas; pill colapsa.

## 4. O que fica a seu critério olhar

- Ler um artigo inteiro no telemóvel (390px) e no desktop (1280px) — a
  experiência de leitura, não só a geometria.
- A rota de **ensaio** (`/ensaios/…`), que vem de markdown e não do Substack.
- Se o contrato de `docs/leitor.md` está claro para quem vai escrever.
- Se algo do vocabulário/voz do site foi quebrado (a voz é fria, técnica,
  críptica; sem "prancha", sem "gazeta"; coletivo anônimo, digital-first).

## 5. Como aprovar (ir ao ar)

1. Aprove esta branch (merge no GitHub, ou `git checkout main && git merge
   revisao/leitor-canonico && git push`).
2. **Push para `main` dispara o deploy** (`.github/workflows/deploy.yml`) e o
   site vai ao ar. Confira o Actions depois.
3. Depois do merge, **apague este `REVISAO.md` e o aviso do `AGENTS.md`** —
   eles existem só enquanto a revisão estiver pendente.

Se algo estiver errado, não faça merge: reporte na branch ou abra issue.
