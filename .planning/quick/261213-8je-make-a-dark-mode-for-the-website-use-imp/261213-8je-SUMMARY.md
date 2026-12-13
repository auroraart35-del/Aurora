---
status: complete
---

# Quick Task 261213-8je — Summary: Dark Mode Noturno

**One-line:** Dark mode via `prefers-color-scheme` — inversão noturna (chão violeta profundo #120033 + tinta cream-bone #edebe7) com **zero drift no modo claro** (cada troca em regra-base resolve para o hex idêntico sob os tokens light), fills violetas e âmbar preservados como "telas", brasão movido para tokens.

**Delivered:**

- `src/styles/gazeta.css`
  - `:root`: novo token `--on-sol: #200069` (texto/bordas sobre fills âmbar — constante nos dois temas; idêntico a `--ink` sob tokens light) + `color-scheme: light`.
  - Bloco escuro no fim do arquivo: `@media (prefers-color-scheme: dark)` re-declara apenas os tokens que invertem — `--canvas: #120033` (chão, mais escuro que todo fill), `--canvas-deep: #0b0021` (painéis recuados: marquee, foot, corpos do leitor), `--ink: #edebe7`, `--ink-dim: rgba(237,235,231,.66)`, `--hot: #edebe7` (hairlines + labels), `--focus: #edebe7`, `color-scheme: dark`; override `.social .social-cell { background: var(--canvas) }` (o estoque #fff brilharia à noite). Fills (`--band`/`--band-deep`/`--sol`/`--coral`/`--folha`/`--paper`/`--on-sol`) deliberadamente NÃO re-declarados — herdam: os blocos violetas continuam sendo os "ink blocks" E o backing screen-blend das mídias dithered (que exige fundo escuro); o âmbar segue o único destaque.
  - Varredura âmbar (9 regras): todo par `background: var(--sol)` + texto/borda `var(--ink)` passou a `var(--on-sol)` — topnav hover/current, grupo quiet/go hover, navlink/quiet aria-current, social hover, `.go:hover`, `.pick:hover`; `.amp-canais button.ativo` ganhou `color: var(--on-sol)`. Sem isso, tinta cream sobre âmbar ≈ 1.9:1 (ilegível) à noite.
  - Fixes de semântica de fill (value-identical sob tokens light → light inalterado): `.amp-barra`, `.amp-visor`, `.odometro b` saíram de `background: var(--ink)` para `var(--band)` (instrumentos de rádio e odômetro são "telas" escuras nos dois temas); `.leitor-nav a/.vazio` saíram de `var(--paper)` para `var(--canvas)` (células de papel-invertido vão escuras à noite).
  - Brasão em tokens: 4 regras por attribute selector (`svg circle[stroke="#200069"]`/`svg g[stroke="#200069"]`/`svg path[fill="#200069"]`/`svg path[stroke="#fff8f7"]`/`svg circle[fill="#fff8f7"]`) — o markup inline (header 38px + sun 88px) fica intocado, os atributos hex permanecem como fallback, e os dois temas resolvem via tokens (light: hexes idênticos; dark: linework cream, recortes na cor do chão, raios âmbar intactos).
- `src/components/Cursor.astro` — `#anel span` (rótulo do cursor) saiu de `var(--ink)` para `var(--band)`.
- `src/layouts/Gazeta.astro` — head: `<meta name="color-scheme" content="light dark">` + par de `<meta name="theme-color">` com `media="(prefers-color-scheme: …)"` (light #fff8f7 / dark #120033) — UA chrome segue o modo sem JS.

**Verification (real, não declarada):**

- `npm run build` verde — 6 páginas (home, publicações, leitor, contato, 404 + navpanel), zero novos deps, zero JS novo, static-only preservado.
- Gates no dist: bloco `@media (prefers-color-scheme:dark)` presente no CSS buildado (`--canvas:#120033`, minifier converteu rgba .66 → `#edebe7a8`, equivalente); metas `color-scheme`/`theme-color` no HTML; nenhum `background: var(--ink)` restante em regra de fill (só `.pill .burger i`, intencional — barras viram cream à noite); nenhum par `var(--sol); color: var(--ink)` restante; regras do brasão presentes.
- **Modo claro provadamente invariante** (probes `getComputedStyle` sob emulação light, todos idênticos ao palheto original): body #fff8f7 / tinta #200069, `.band` #200069+#fff8f7, `.social-cell` #fff (base preservada), `.amp-barra` #200069, brasão #200069 (anel/raios/cometa), marquee/foot #f2edf4, hairlines #200069. Screenshot light analisado: página cream limpa, emblema solar, células hairline, nav flat, acentos âmbar — sem defeito.
- **Modo escuro verificado por probe + screenshot** (emulação dark, desktop 1280px): body #120033 / tinta #edebe7 (≈16:1, AA/AAA), `.band` #200069+#fff8f7 preservado, `.social-cell` #120033 com ícone cream, `.lead-fig`/`.inspo .face` #150048 (screen-blend intacto — imagem duotone legível), `.amp-barra`/`.amp-visor` #200069 com `#radio-tempo` âmbar (≈9.5:1) e `#radio-now` #fff8f7, `.odometro b` #200069+âmbar, brasão cream (anel/raios stroke #edebe7, cometa stroke #120033, raios fill #ffb703), marquee/foot #0b0021, hairlines cream. Screenshot dark analisado: chão violeta profundo, tinta cream, emblema legível, sem texto invisível, sem cream-on-cream, sem caixa branca, imagem duotone intacta.
- Contato dark: `.plate` #200069 + borda cream, scrim `screen` + dither intactos, texto do scrim #fff8f7.
- Publicações dark: tab `aria-current` âmbar #ffb703 + texto `--on-sol` #200069 (legível, ≈9.5:1), rows do ledger cream, input de subscribe #120033.
- Leitor dark: `.leitor-nav` container cream (gap hairline) + células #120033 cream-text, prosa cream, resumo ink-dim rgba(.66) (≈6.6:1, AA), fecho cream.
- Mobile 360px dark: navpanel #120033, burger cream, links cream, tab `aria-current` âmbar+púrpura (o probe pegou exatamente esse elemento — a varredura `--on-sol` cobre os dois navs, topnav e navpanel).
- Contraste noturno: tinta cream no chão ≈16:1; ink-dim no chão ≈6.6:1; âmbar sobre fills violetas ≈9.5:1; `--on-sol` sobre âmbar ≈9.5:1 — tudo AA/AAA.
- Shots de verificação em `shots/dark-{contato,publicacoes,leitor}-desktop.png` + `shots/dark-mobile-navpanel.png` (diretório gitignored).
- Servidor de preview :4321 reiniciado/conferido: HTML e CSS servidos batem com o build novo (marcadores theme-color + `--canvas:#120033` no conteúdo servido).

**Deviações do plano:** nenhuma no conteúdo. Execução inline pelo Hermes (sem dispatch de planner/executor) conforme instrução permanente do owner ("code work is done directly by Hermes in the repo") e plano free com rate-limit — o passo `worktree-pre-dispatch-commit` do manifest não se aplica (sem worktree de dispatch; trabalho atômico na main, árvore limpa antes).

**Deferred / not covered (declarado, não descartado silenciosamente):**

- **Toggle manual de tema:** ~~só OS-driven~~ → **FEITO no follow-up do mesmo dia** (pedido do owner): controle de três estados (auto/claro/escuro) na faixa Anos2000 do rodapé — fora do nav owner-pinned; persiste em `localStorage` (`aurora_tema`); bootstrap no `<head>` (sem flash); `data-theme` força o tema sobre o OS. Detalhes na seção Follow-up abaixo.
- **`public/favicon.svg` + `public/botao-aurora.svg`** mantêm os hexes diurnos (SVGs externos, inalcançáveis por CSS de página). Variants escuros via `<link media>` são polish barato se o owner se importar com a tab bar à noite.
- **A paleta noturna do surface brief (#211354/#643AFC/#4427AB) NÃO foi adotada** — introduz um segundo violeta e quebraria a disciplina de single-ink; o dark mode inverte o modelo cream shipped em vez disso (emprestando só a tinta #edebe7 e a ideia de escuridão do chão). Se o owner quiser esse mundo alternativo, é conversa de redesign, não um bloco de tokens.
- HTML de artigos Substack (`p.html`) pode trazer cores inline do autor — lado de conteúdo, fora do escopo de tema.

**Follow-up (mesmo dia, pedido do owner): toggle manual de tema.** O owner pediu "add something to toggle it" — implementado como controle de três estados na faixa Anos2000 (rodapé de toda página; o nav continua owner-pinned, sem botão de tema):

- **Markup** (`Anos2000.astro`): `<button id="tema-toggle" class="y2k-modo">modo: auto</button>` ao lado do botão pixel AURORA.
- **CSS** (`gazeta.css`): `.y2k-modo` na linguagem dos botões da casa (hairline `--hot`, uppercase 11px, hover inverte band+paper). Token novo `--celula` (stock da célula social: #fff dia / #120033 noite) substitui o `background: #fff` hardcoded e o override dark-scoped anterior (fonte única, light invariante). Bloco dark reestruturado: `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) {…} }` (auto) **+** `:root[data-theme="dark"] {…}` (forçado) — os dois blocos escuros mantidos em sincronia (comentário no arquivo).
- **JS**: bootstrap `<script is:inline>` no `<head>` lê `localStorage.aurora_tema` e seta `data-theme` antes do primeiro paint (sem flash); handler no `initChrome` (re-bind em `astro:page-load`, padrão `dataset.ready`) cicla auto→claro→escuro→auto, persiste `aurora_tema`, sincroniza label + aria-label.
- **Verificado** (matriz de 7 fases, probes computados + screenshot): auto segue o OS; **claro forçado vence o OS-dark**; **escuro forçado vence o OS-light**; o ciclo retorna a auto (remove o atributo); persiste via reload; bootstrap sem flash; light continua invariante (`--celula`=#fff, social-cell #fff). Shot: `shots/toggle-footer-light.png`.
- **Live:** commit `45b1135` pushado; GitHub Pages (auroraart35-del.github.io/Aurora/) **e** Vercel (www.ligaurora.com.br) servem o toggle + o sistema de tema completo (CSS `Gazeta.B_aWGTq9.css` com `data-theme=dark`, `:not([data-theme=light])` e `--celula`); workflow de deploy verde.

**Known-state:** build verde (6 páginas); light byte-equivalente ao pré-change; dark verificado por probe+screenshot em 5 superfícies; toggle verificado em matriz de 7 fases; **live em GH Pages + Vercel**; nenhuma mudança em data/CI/CMS/nav/deps.