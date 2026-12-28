# Contrato do leitor

Regras de escrita para quem publica texto na Aurora. Um texto, uma folha:
o site tem **uma** página de artigo (`src/components/LeitorArtigo.astro`) e
**uma** folha de estilo (bloco `.leitor*` em `src/styles/gazeta.css`). Não
existe modelo por artigo, cor por artigo, fonte por artigo. O que o redator
escreve é texto; o site cuida do resto.

Todo texto escrito aqui passa pelo mesmo
canonicalizador (`src/data/prosa.js`). Ele converte o que chega nas formas
que o estilo conhece. Se o redator respeitar as formas abaixo, o texto sai
certo sem ninguém tocar em código.

## De onde o texto vem

- **Pages CMS** (coleção **Ensaios e textos**) é o único caminho de
  publicação: o rich-text do corpo vira um arquivo em
  `src/content/ensaios/` (nome a partir do título, `{primary}.md`) e o texto
  vira `/ensaios/<slug>/`.
- Quem prefere arquivo, edita o `.md` direto e commite em `main` — o build
  roda sozinho em cada push.

O import do Substack (`scripts/substack.mjs`, a cada 6 horas no CI) foi
removido a pedido do dono em 2026-12-16: o site não puxa texto de plataforma
nenhuma. Os dois textos que vinham do feed foram migrados para a coleção
(`organicismo-politico1`, `e-a-verdade-vos-libertara`) e as URLs antigas
`/publicacoes/<slug>/` redirecionam para `/ensaios/<slug>/` via stubs
estáticos. O link de assinatura também saiu — o site não manda mais para plataforma alguma: quem quiser acompanhar entra na pré-lista própria em `/assine`, que guarda e-mail + consentimento.

## O que o redator usa

| Intenção | Como se escreve |
|---|---|
| Parágrafo | texto normal, uma quebra de linha em branco entre parágrafos |
| Título de seção | H2. H3 para subseção. **Não use H1** — o H1 é o título do artigo |
| Citação em bloco | no CMS, digite `/` e escolha **Citação** (ou **Citação assinada**); em arquivo, `>` — sem HTML |
| Lista | lista com marcadores ou numerada |
| Tabela | tabela de markdown (`| col | col |`) — cabeçalho na primeira linha. Markdown não tem legenda de tabela; se for preciso nomear a tabela, escreva uma frase antes dela |
| Divisor de cena | linha horizontal (`---` sozinho numa linha), com parcimônia |
| Imagem | imagem simples com a legenda no texto alternativo: `![legenda](/uploads/arquivo.jpg)` |
| Nota de rodapé | `[^1]` no lugar da chamada; a nota vai na caixa **Notas de rodapé** do CMS (uma por linha) ou no fim do texto, em arquivo |
| Negrito / itálico | `**negrito**`, `*itálico*` |

Markdown que o editor rico não tiver: escreva no arquivo. Tudo o que está acima
é aceito.

## Notas

`[^1]` funciona; `^[1]` sai como texto literal. No CMS, as notas têm caixa
própria — **Notas de rodapé**, embaixo do corpo: **uma nota por linha**, e o
número vem da ordem das linhas. No corpo, chame com `[^1]`, `[^2]`… Em arquivo,
as definições podem ficar no fim do texto, uma por linha:

```md
O argumento cresceu³ durante a década.

[^3]: Rudi Rocha (com Francisco Costa e Angelo Marcantonio), artigo
“Stop Suffering!”, 2022.
```

Em tela larga a nota sobe para a régua lateral, ao lado da linha em que foi
chamada; em tela estreita ela volta para o fim do texto, sob o título
**Notas**. Use a caixa **OU** as definições no fim do corpo — nunca as duas.

## Imagens

- A legenda vem do texto alternativo (`alt`). Sem alt, a imagem sai sem
  legenda.
- O porte é decidido pela largura do arquivo: largo (≈900 px ou mais) ocupa a
  coluna inteira; médio (≈380–900) sai centrado; pequeno sai pequeno. Não há
  classe para escolher, e não há como forçar um porte pelo texto.
- Arquivo vai em `public/uploads/` (o CMS sobe por lá). Peso: nada acima de
  400 KB (`node scripts/optimize-images.mjs` tem a lista dos arquivos).
  Depois de acrescentar imagem em ensaio, rode `node scripts/md-img-lazy.mjs`.
- A medida vem da largura da imagem. No atalho `![alt](/arquivo)` vale a
  largura do arquivo; para ajustar o tamanho na escrita, declare `width` e
  `height` no `<img>` — o site honra a largura e só aplica o teto do porte.
  Estética segue vetada: nada de `style`/`class`.

## O que não vai

- Cor, fonte, tamanho, alinhamento, espaçamento — nada de `style`, `class`,
  `<font>`, `<span style>`, HTML de layout. O canonicalizador descarta.
- H1 no corpo, dois títulos de seção no mesmo nível seguidos, parágrafo em
  CAIXA ALTA, emoji como marcador de seção.
- IFrame, vídeo, áudio embutido no corpo do texto.
- Botão de assinatura, campo de e-mail, “compartilhe isto”: o site já tem a
  caixa de assinatura no topo e no rodapé. Não as reescreva no corpo do texto.
- Legenda com estilo próprio, nota no meio do parágrafo, nota como
  parêntese.

## Antes de publicar

1. Salve (CMS) ou commite em `main` (arquivo). O build roda sozinho.
2. Leia a página gerada: `/ensaios/<slug>/`. Confere título, data, resumo,
   assinatura, legenda das imagens e o salto das notas.
3. Datas definem a ordem do acervo. Texto antigo:
   data aproximada no campo **Data de publicação**; a referência completa
   pode ficar em **Data de edição (referência)**, que o site não usa para
   ordenar.

O que o redator controla é o texto. O que o texto é — parágrafo, seção,
citação, imagem, nota — o site lê e formata. Uma folha, sempre.
