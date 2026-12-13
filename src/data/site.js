/**
 * Site data — Aurora Coletivo.
 *
 * UM PONTO DE TROCA (princípio de backend): tudo que é amostra está aqui,
 * marcado como AMOSTRA. O índice (publicacoes/) e o leitor ([slug].astro)
 * leem deste mesmo módulo. Quando o Substack existir, troque `substack`
 * pelo endereço real, ligue `substackReal` e substitua `posts` pelo feed
 * do Substack — as páginas não mudam.
 */

import substack from './substack.json';
import siteConfig from './site.json';
import edicoesLista from './edicoes_lista.json';

const temSubstack = substack.length > 0;

export const site = {
  ...siteConfig,
  substackReal: temSubstack, // false = as páginas exibem o aviso de amostra
};

/**
 * AMOSTRA — nenhuma escrita publicada existe ainda.
 * Estes textos são material de demonstração: o leitor e o índice funcionam
 * a partir deles e passam a ler o feed do Substack quando `substack` for real.
 * Ordem: mais recente primeiro.
 */
const amostras = [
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

const fmt = (iso, o) => new Date(iso).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo', ...o });

const dec = (s) => {
  if (typeof s !== 'string') return s;
  let prev, cur = s;
  do {
    prev = cur;
    cur = cur
      .replace(/&amp;/g, '&')
      .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
      .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
      .replace(/&quot;/g, '"')
      .replace(/&apos;|&#39;/g, "'")
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>');
  } while (cur !== prev);
  return cur;
};

const extrairAutor = (html) => {
  if (typeof html !== 'string') return '';
  const textoLimpo = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const m = textoLimpo.match(/[-–—]\s*Texto\s+por\s+([^,.;\n]+)/i);
  return m ? m[1].trim() : '';
};

const edicaoPorPublicacao = new Map();
for (const ed of Array.isArray(edicoesLista) ? edicoesLista : []) {
  const nome = String(ed?.titulo ?? '').trim();
  if (!nome) continue;
  for (const pid of Array.isArray(ed?.publicacoes) ? ed.publicacoes : []) {
    const key = String(pid ?? '').trim();
    if (key && !edicaoPorPublicacao.has(key)) edicaoPorPublicacao.set(key, nome);
  }
}

const reais = substack.map((p, i) => ({
  ...p,
  titulo: dec(p.titulo),
  resumo: dec(p.resumo).replace(/\be socais\b/gi, 'e sociais'),
  corpo: Array.isArray(p.corpo) ? p.corpo.map(dec) : dec(p.corpo),
  numero: String(substack.length - i).padStart(3, '0'),
  tag: 'texto',
  autor: p.autor || extrairAutor(p.html) || siteConfig.nome,
  edicao: p.edicao || p.dossie || edicaoPorPublicacao.get(p.id) || undefined,
  data: fmt(p.iso, { day: '2-digit', month: 'short', year: 'numeric' }),
  meta: fmt(p.iso, { day: '2-digit', month: '2-digit' }) + '.',
  kws: [],
  lead: i === 0,
}));

// enquanto o Substack não for lido, o site mostra as amostras
export const posts = temSubstack ? reais : amostras;