# Contrato do leitor

Regras de escrita para quem publica texto na Aurora. Um texto, uma folha:
o site tem **uma** página de artigo (`src/components/LeitorArtigo.astro`) e
**uma** folha de estilo (bloco `.leitor*` em `src/styles/gazeta.css`). Não
existe modelo por artigo, cor por artigo, fonte por artigo. O que o redator
escreve é texto; o site cuida do resto.

Todo texto — vindo do Substack ou escrito aqui — passa pelo mesmo
canonicalizador (`src/data/prosa.js`). Ele converte o que chega nas formas
que o estilo conhece. Se o redator respeitar as formas abaixo, o texto sai
certo sem ninguém tocar em código.

## De onde o texto vem

- **Substack** (`orgaoaurora.substack.com`): a publicação sai lá e chega
  aqui sozinha. O import (`scripts/substack.mjs`, a cada 6 horas) traz o
  corpo, o título, o resumo, a data, o tempo de leitura e o endereço do
  post. Nada se registra, nada se cola, nada se revisa no site.
- **Aqui** (arquivo em `src/content/ensaios/` ou o campo **Corpo do ensaio**
  do Pages CMS): texto que não vai ao Substack — acervo, texto de
  colaborador, nota própria. O arquivo recebe nome a partir do título
  (`{primary}.md`) e vira `/ensaios/<slug>/`.

Os dois caminhos chegam na mesma folha. O CMS não publica no Substack, e o
Substack não passa pelo CMS: cada texto tem uma origem só.

## O que o redator usa

| Intenção | Como se escreve |
|---|---|
| Parágrafo | texto normal, uma quebra de linha em branco entre parágrafos |
| Título de seção | H2. H3 para subseção. **Não use H1** — o H1 é o título do artigo |
| Citação em bloco | citação de bloco (blockquote), sem HTML |
| Lista | lista com marcadores ou numerada |
| Tabela | tabela de markdown (`| col | col |`) — cabeçalho na primeira linha. Markdown não tem legenda de tabela; se for preciso nomear a tabela, escreva uma frase antes dela |
| Divisor de cena | linha horizontal (`---` sozinho numa linha), com parcimônia |
| Imagem | imagem simples com a legenda no texto alternativo: `![legenda](/uploads/arquivo.jpg)` |
| Nota de rodapé | `[^1]` no lugar da chamada e a nota escrita no fim do texto |
| Negrito / itálico | `**negrito**`, `*itálico*` |

Markdown que o editor rico não tiver: escreva no arquivo. Tudo o que está
acima é aceito pelos dois caminhos.

## Notas

`[^1]` funciona; `^[1]` sai como texto literal. As notas vão no fim do texto,
uma por linha:

```md
O argumento cresceu³ durante a década.

[^3]: Rudi Rocha (com Francisco Costa e Angelo Marcantonio), artigo
“Stop Suffering!”, 2022.
```

Em tela larga a nota sobe para a régua lateral, ao lado da linha em que foi
chamada; em tela estreita ela volta para o fim do texto, sob o título
**Notas**. O redator não decide isso, e não precisa numerar por conta:
o número vem da ordem das chamadas.

## Imagens

- A legenda vem do texto alternativo (`alt`). Sem alt, a imagem sai sem
  legenda.
- O porte é decidido pela largura do arquivo: largo (≈900 px ou mais) ocupa a
  coluna inteira; médio (≈380–900) sai centrado; pequeno sai pequeno. Não há
  classe para escolher, e não há como forçar um porte pelo texto.
- Arquivo vai em `public/uploads/` (o CMS sobe por lá). Peso: nada acima de
  400 KB (`node scripts/optimize-images.mjs` tem a lista dos arquivos).
  Depois de acrescentar imagem em ensaio, rode `node scripts/md-img-lazy.mjs`.
- Nada de HTML de imagem (`<img width=… style=…>`): o site é quem dá medida.

## O que não vai

- Cor, fonte, tamanho, alinhamento, espaçamento — nada de `style`, `class`,
  `<font>`, `<span style>`, HTML de layout. O canonicalizador descarta.
- H1 no corpo, dois títulos de seção no mesmo nível seguidos, parágrafo em
  CAIXA ALTA, emoji como marcador de seção.
- IFrame, vídeo, áudio embutido no corpo do texto.
- Botão de assinatura, campo de e-mail, “compartilhe isto”: o import já
  descarta essas caixas do Substack. Não as reescreva à mão.
- Legenda com estilo próprio, nota no meio do parágrafo, nota como
  parêntese.

## Antes de publicar

1. Salve (CMS) ou commite em `main` (arquivo). O build roda sozinho.
2. Leia a página gerada: `/ensaios/<slug>/`. Confere título, data, resumo,
   assinatura, legenda das imagens e o salto das notas.
3. Não edite `src/data/substack.json`: quem escreve ali é o import.
4. Datas definem a ordem do acervo e o número da publicação. Texto antigo:
   data aproximada no campo **Data de publicação**; a referência completa
   pode ficar em **Data de edição (referência)**, que o site não usa para
   ordenar.

O que o redator controla é o texto. O que o texto é — parágrafo, seção,
citação, imagem, nota — o site lê e formata. Uma folha, sempre.
