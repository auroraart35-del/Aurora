import { getCollection } from 'astro:content';
import { site } from './site.js';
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

  return [...deMd].sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());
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