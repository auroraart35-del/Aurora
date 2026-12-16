/**
 * Site data — Aurora Coletivo.
 *
 * UM PONTO DE TROCA (princípio de backend): o índice (publicacoes/) e o
 * leitor ([slug].astro) leem deste mesmo módulo. Os textos vêm do feed do
 * Substack (`substack.json`, escrito por CI); `substackReal` marca se há
 * escrita publicada. Trocar de backend muda só este arquivo — as páginas
 * não mudam.
 */

import substack from './substack.json';
import siteConfig from './site.json';
import edicoesLista from './edicoes_lista.json';

const temSubstack = substack.length > 0;

export const site = {
  ...siteConfig,
  substackReal: temSubstack, // false = as páginas exibem o aviso de amostra
};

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
  tag: 'texto',
  autor: "Aurora Coletivo",
  edicao: p.edicao || p.dossie || edicaoPorPublicacao.get(p.id) || undefined,
  data: fmt(p.iso, { day: '2-digit', month: 'short', year: 'numeric' }),
  meta: fmt(p.iso, { day: '2-digit', month: '2-digit' }) + '.',
  kws: [],
  lead: i === 0,
}));

export const posts = reais;