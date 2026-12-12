/**
 * Site data — Aurora Coletivo.
 *
 * UM PONTO DE TROCA (princípio de backend): tudo que é amostra está aqui,
 * marcado como AMOSTRA. O índice (publicacoes/) e o leitor ([slug].astro)
 * leem deste mesmo módulo. Quando o Substack existir, troque `substack`
 * pelo endereço real, ligue `substackReal` e substitua `posts` pelo feed
 * do Substack — as páginas não mudam.
 */

import imgCamoes from '../assets/img/camoes.jpg';
import imgPessoa from '../assets/img/pessoa.jpg';
import imgNietzsche from '../assets/img/nietzsche.jpg';
import imgDeleuze from '../assets/img/deleuze.webp';
import imgMarinetti from '../assets/img/marinetti.jpg';
import imgJunger from '../assets/img/junger.jpg';

export const site = {
  nome: 'Aurora Coletivo',
  // AMOSTRA — trocar pelo endereço real do Substack quando ele existir.
  substack: 'https://orgaoaurora.substack.com',
  substackReal: false, // false = as páginas exibem o aviso de amostra
  // AMOSTRA — trocar pelo endereço real de contato.
  email: 'contato@auroracoletivo.com.br',
  emailReal: false,
  protocolo: 'fechamento 03:00 · publicação 05:00 BRT',
};

/**
 * AMOSTRA — nenhuma escrita publicada existe ainda.
 * Estes textos são material de demonstração: o leitor e o índice funcionam
 * a partir deles e passam a ler o feed do Substack quando `substack` for real.
 * Ordem: mais recente primeiro.
 */
export const posts = [
  {
    id: 'forma-energetica-do-mundo',
    numero: '007',
    tag: 'nota',
    data: '04 dez 2026',
    meta: 'turno 03:00 · 04.12.',
    titulo: 'A forma energética do mundo: notas de fechamento',
    resumo: 'Notas do fechamento de 03:00: como a energia do mundo vira pauta antes do sol.',
    tempo: '6 min',
    kws: ['energia', 'fechamento'],
    lead: true,
    dest: true,
    corpo: [
      'Nota de fechamento, 03:12. A forma energética do mundo não é opinião — é leitura medida. O turno mediu o que entrou e o que caiu; a medida é o texto.',
      'O protocolo das 05:00 rodou 40 minutos adiantado. O adiantamento não é erro: é o sol chegando antes da equipe.',
      'O arquivo registra dez entradas; sete públicas, três retidas por turno. O que foi retido não é sigilo — é espera.',
    ],
  },
  {
    id: 'cartas-dos-navegadores',
    numero: '006',
    tag: 'série',
    data: '27 nov 2026',
    meta: 'turno 04:00 · 27.11.',
    titulo: 'Cartas dos navegadores — leitura anotada',
    resumo: 'Quem se deitou com a história e a tomou pelos braços, reivindicando-a para si.',
    tempo: '11 min',
    kws: ['navegadores', 'leitura'],
    dest: true,
    corpo: [
      'Os navegadores lusos não atravessaram o mar como quem atravessa uma conta: atravessaram-no como quem se deita com algo. A volúpia é o detalhe que a historiografia costuma cortar.',
      'Cartas em forma de livro. É assim que o ardor dos antigos chega até nós: não como doutrina, como correspondência. Tornam-nos amigos sem invalidar o que é novo e belo.',
      'Reivindicar a história não é restaurar nada. É escolher, com as mãos, o que continua em uso.',
    ],
  },
  {
    id: 'veu-da-progresso',
    numero: '005',
    tag: 'leitura',
    data: '20 nov 2026',
    meta: 'turno 03:00 · 20.11.',
    titulo: 'O véu: progresso, face e arquivo',
    resumo: 'A face que aparece quando a ideia de futuro perde o véu: envelhecida, enrugada, torta e torpe.',
    tempo: '14 min',
    kws: ['progresso', 'arquivo'],
    corpo: [
      'Nem todos se assustaram quando caiu o véu da moça chamada "progresso". Assustaram-se os que têm em si uma sensibilidade e uma força naturais — aqueles que a mesma senhora impediu de se derramarem sobre a terra.',
      'Há um inventário do porvir que se recita como quem recita um destino: as máquinas, a singularidade, a exploração espacial, a dissolução do gênero, da raça, da nação, as tecnocracias imperiais governadas por bilionários. O elenco é tirânico e ninguém o assinou.',
      'A moral obriga-nos a renegar passados terríveis; o desânimo obriga-nos a renegar o futuro. Entre os dois, resta o morno satisfatório — e o morno não se defende com entusiasmo, defende-se com precisão.',
    ],
  },
  {
    id: 'turno-0300',
    numero: '004',
    tag: 'registro',
    data: '13 nov 2026',
    meta: 'turno 03:00 · 13.11.',
    titulo: 'Turno 03:00 — diário de fechamento',
    resumo: 'Diário do turno das 03:00: o que entra e o que cai da edição.',
    tempo: '3 min',
    kws: ['turno', 'diário'],
    corpo: [
      'Diário de turno, 13.nov, 03:00–05:00. Três textos fechados; um rejeitado pelo critério 4; duas notas de método.',
      'Nada aconteceu. O turno cumpriu. O diário existe para provar que o nada foi trabalhado.',
    ],
  },
  {
    id: 'nove-criterios',
    numero: '003',
    tag: 'editoria',
    data: '06 nov 2026',
    meta: 'turno 04:00 · 06.11.',
    titulo: 'Nove critérios: nota de método',
    resumo: 'Os nove critérios que decidem o que a Aurora publica.',
    tempo: '4 min',
    kws: ['método', 'critérios'],
    corpo: [
      'Os nove critérios de editoria, em ordem alfabética de peso. Critério 4: o texto deve arder sem fumaça. Critério 9: deve caber no arquivo sem pedido.',
      'Os outros sete não se resumem: resumir critério é traição. Quem chega ao arquivo chega aos nove inteiros.',
    ],
  },
  {
    id: 'ata-publica',
    numero: '002',
    tag: 'ata',
    data: '30 out 2026',
    meta: 'turno 03:00 · 30.10.',
    titulo: 'Ata pública: entrada da comunidade',
    resumo: 'Registro público da entrada da comunidade de pauta.',
    tempo: '3 min',
    kws: ['ata', 'comunidade'],
    corpo: [
      'Ata da pauta de 30.out: onze presentes; três entradas novas aprovadas por aclamação de silêncio.',
      'Próxima pauta: terça, online, turno igual. A ata é lida em voz alta antes de ser assinada.',
    ],
  },
  {
    id: 'ata-1-horizontes',
    numero: '001',
    tag: 'ata',
    data: '27 jul 2026',
    meta: 'turno 03:00 · 27.07.',
    titulo: 'Ata nº 1: os três horizontes',
    resumo: 'Os três horizontes da Aurora, registrados em ata.',
    tempo: '2 min',
    kws: ['ata', 'horizontes'],
    corpo: [
      'Ata nº 1. Fundada a revista. Declarados os três horizontes: digital, comunidade, espectro.',
      'Fixados os horários: fechamento 03:00, publicação 05:00 BRT. A ata é o arquivo.',
    ],
  },
];

/**
 * AMOSTRA — referências do coletivo (os nossos mortos). Ordem: a do dono.
 * `img` é a URL resolvida pelo bundler (o rotator da home consome via JSON).
 */
export const mortos = [
  { name: 'Fernando Pessoa', years: '1888–1935', line: 'heteronímia: o autor como protocolo multiplicável. Nomes em turno.', url: 'https://pt.wikipedia.org/wiki/Fernando_Pessoa', img: imgPessoa.src },
  { name: 'Luís de Camões', years: 'c. 1524–1580', line: 'tomada da história como técnica: reivindicar a narrativa, não recebê-la.', url: 'https://pt.wikipedia.org/wiki/Lu%C3%ADs_de_Cam%C3%B5es', img: imgCamoes.src },
  { name: 'Filippo Tommaso Marinetti', years: '1876–1944', line: 'velocidade como método: demolir o museu, elevar a máquina, publicar o futuro.', url: 'https://pt.wikipedia.org/wiki/Filippo_Tommaso_Marinetti', img: imgMarinetti.src },
  { name: 'Ernst Jünger', years: '1895–1998', line: 'a frente como laboratório: observar a tempestade de aço sem se dissolver nela.', url: 'https://pt.wikipedia.org/wiki/Ernst_J%C3%BCnger', img: imgJunger.src },
  { name: 'Gilles Deleuze', years: '1925–1995', line: 'rizoma: entrada pelo meio. Sem raiz, sem sumidade, sem fim.', url: 'https://pt.wikipedia.org/wiki/Gilles_Deleuze', img: imgDeleuze.src },
  { name: 'Friedrich Nietzsche', years: '1844–1900', line: 'martelo como instrumento: força medida em ato, não em moral.', url: 'https://pt.wikipedia.org/wiki/Friedrich_Nietzsche', img: imgNietzsche.src },
];

/**
 * AMOSTRA — indicações da semana. Capas e links a preencher quando houver canal real.
 */
export const picks = [
  { tipo: 'álbum', shape: 'r-sq', t: 'Título do álbum', a: 'Artista' },
  { tipo: 'filme', shape: 'r-po', t: 'Título do filme', a: 'Direção' },
  { tipo: 'série', shape: 'r-po', t: 'Título da série', a: 'Criação' },
  { tipo: 'livro', shape: 'r-po', t: 'Título do livro', a: 'Autoria' },
];

/**
 * Manifesto — o texto do dono (base da voz editorial, cf. docs/ensaio.md).
 * Parágrafos verbatim; a home renderiza um <p> por item.
 */
export const manifesto = [
  'Um desânimo geral, prestes a ser vomitado, sobe ao palato de todos quando se menciona o porvir. As máquinas, a singularidade, a exploração espacial, a dissolução do gênero, da raça, da nação, tecnocracias imperiais governadas por bilionários: eis o elenco de um destino tirânico, no qual a rosa da vida humana, sem exalar o perfume, apenas murcha, cada vez mais próxima do fim. E, ao voltar a cabeça, o mesmo homem arregala os olhos perante passados terríveis e violentos, que a moral o obriga a renegar. Um último homem que nem sequer inventou para si uma felicidade. De cócoras, chora no escuro justamente por ser o último, mas clama por sê-lo: deposita a esperança no fim de tudo, inclusive no próprio.',
  'E se olhássemos com outros olhos? E se o mar infindo à nossa frente não fosse apenas as profundezas, lotadas de monstros sem nome em língua humana, mas também a superfície, que nos incita à peleja contra as ondas ou à contemplação da calmaria? O mar salgado que, inevitavelmente, nos levará a novas terras. Traremos à memória, mais uma vez, os navegadores lusos, aqueles que com volúpia se deitaram com a história e a tomaram pelos braços, reivindicando-a para si.',
  '“Já não cremos que uma verdade continua verdade quando se lhe tira o véu”, nem naquela de que o progresso nos levará a um futuro melhor. Talvez a um apenas satisfatório, o morno satisfatório. O ardor dos antigos nos anima, suas cartas em forma de livro nos tornam amigos, sem invalidar o que é novo e belo.',
  'Entretanto, nem todos se assustaram quando caiu o véu da moça chamada “progresso”, revelando a face horripilante, envelhecida, enrugada, torta e torpe. Apenas aqueles que têm em si uma sensibilidade e uma força naturais, que essa mesma senhora impediu de se derramarem sobre a terra.',
  'Só o amor explosivo entre os opostos, o passado e o futuro, a máquina e o homem, o luso e o universal, pode iluminar de novo o rosto abatido da juventude. Pode repetir-se a vitória sobre o caos e a noite. Pode, enfim, vir a Aurora.',
];
