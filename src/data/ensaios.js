import { getCollection } from 'astro:content';
import { posts, site } from './site.js';
import edicoesLista from './edicoes_lista.json';
import { base as basePadrao } from '../utils/base.js';

export function slugifyEdicao(nome) {
  return String(nome ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const fmtPt = (date) =>
  date.toLocaleDateString('pt-BR', {
    timeZone: 'UTC',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

const MESES_PT = {
  jan: 0, fev: 1, mar: 2, abr: 3, mai: 4, jun: 5,
  jul: 6, ago: 7, set: 8, out: 9, nov: 10, dez: 11,
};

function parseDataPt(str) {
  if (!str) return new Date(0);
  const m = String(str).toLowerCase().match(/(\d{1,2})\s+([a-zç]{3})\s+(\d{4})/);
  if (!m) return new Date(0);
  const mes = MESES_PT[m[2]] ?? 0;
  return new Date(Date.UTC(Number(m[3]), mes, Number(m[1]), 12, 0, 0));
}

export async function getCatalogoEnsaios(base = basePadrao) {
  let mdEntries = [];
  try {
    mdEntries = await getCollection('ensaios');
  } catch {
    mdEntries = [];
  }

  const deMd = mdEntries.map((entry) => {
    const rawDate = entry.data.data instanceof Date ? entry.data.data : new Date(entry.data.data);
    const pubDate = new Date(Date.UTC(rawDate.getUTCFullYear(), rawDate.getUTCMonth(), rawDate.getUTCDate(), 12, 0, 0));
    const palavras = String(entry.body ?? '').trim().split(/\s+/).filter(Boolean).length;
    const edicao = entry.data.edicao?.trim() || entry.data.dossie?.trim() || undefined;
    return {
      origem: 'colecao',
      id: entry.id,
      numero: '',
      titulo: entry.data.titulo,
      resumo: entry.data.resumo ?? '',
      autor: entry.data.autor || site.nome,
      edicao,
      tag: entry.data.tag || 'ensaio',
      data: fmtPt(pubDate),
      pubDate,
      tempo: `${Math.max(1, Math.round(palavras / 200))} min`,
      url: `${base}ensaios/${entry.id}/`,
      entry,
    };
  });

  const dePosts = posts.map((p) => {
    const pubDate = p.iso ? new Date(p.iso) : parseDataPt(p.data);
    const edicao = p.edicao?.trim() || p.dossie?.trim() || undefined;
    return {
      origem: 'publicacao',
      id: p.id,
      numero: p.numero,
      titulo: p.titulo,
      resumo: p.resumo ?? '',
      autor: p.autor || site.nome,
      edicao,
      tag: p.tag || 'texto',
      // o feed traz iso; a data exibida é a mesma régua pt-BR dos ensaios
      data: p.data || (Number.isNaN(pubDate.getTime()) ? '' : fmtPt(pubDate)),
      pubDate,
      tempo: p.tempo || '3 min',
      url: `${base}publicacoes/${p.id}/`,
      post: p,
    };
  });

  return [...deMd, ...dePosts]
    .sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime())
    .map((item, idx) => ({
      ...item,
      numero: String(idx + 1).padStart(3, '0'),
    }));
}

export async function getEdicoes(base = basePadrao) {
  const catalogo = await getCatalogoEnsaios(base);
  const mapa = new Map();

  for (const cfg of Array.isArray(edicoesLista) ? edicoesLista : []) {
    const titulo = String(cfg?.titulo ?? '').trim();
    if (!titulo) continue;
    const slug = slugifyEdicao(cfg?.slug || titulo);
    if (!slug) continue;
    mapa.set(slug, {
      slug,
      titulo,
      data: String(cfg?.data ?? '').trim(),
      descricao: String(cfg?.descricao ?? '').trim(),
      itens: [],
    });
  }

  for (const item of catalogo) {
    if (!item.edicao) continue;
    const slug = slugifyEdicao(item.edicao);
    if (!slug) continue;
    if (!mapa.has(slug)) {
      mapa.set(slug, {
        slug,
        titulo: item.edicao,
        data: item.data,
        descricao: '',
        itens: [],
      });
    }
    const ed = mapa.get(slug);
    ed.itens.push(item);
    if (!ed.data && item.data) ed.data = item.data;
  }

  return [...mapa.values()];
}