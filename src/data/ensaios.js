import { getCollection } from 'astro:content';
import { posts, site } from './site.js';
import dossiesConfig from './dossies.json';

export function slugifyDossie(nome) {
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
    timeZone: 'America/Sao_Paulo',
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
  return new Date(Date.UTC(Number(m[3]), mes, Number(m[1]), 8, 0, 0));
}

export async function getCatalogoEnsaios(base = import.meta.env.BASE_URL) {
  let mdEntries = [];
  try {
    mdEntries = await getCollection('ensaios');
  } catch {
    mdEntries = [];
  }

  const deMd = mdEntries.map((entry) => {
    const pubDate = entry.data.data instanceof Date ? entry.data.data : new Date(entry.data.data);
    const palavras = String(entry.body ?? '').trim().split(/\s+/).filter(Boolean).length;
    return {
      origem: 'colecao',
      id: entry.id,
      numero: '',
      titulo: entry.data.titulo,
      resumo: entry.data.resumo ?? '',
      autor: entry.data.autor || site.nome,
      dossie: entry.data.dossie?.trim() || undefined,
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
    return {
      origem: 'publicacao',
      id: p.id,
      numero: p.numero,
      titulo: p.titulo,
      resumo: p.resumo ?? '',
      autor: p.autor || site.nome,
      dossie: p.dossie?.trim() || undefined,
      tag: p.tag || 'texto',
      data: p.data,
      pubDate,
      tempo: p.tempo || '3 min',
      url: `${base}publicacoes/${p.id}/`,
      post: p,
    };
  });

  return [...deMd, ...dePosts].sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());
}

export async function getDossies(base = import.meta.env.BASE_URL) {
  const catalogo = await getCatalogoEnsaios(base);
  const mapa = new Map();

  for (const cfg of Array.isArray(dossiesConfig) ? dossiesConfig : []) {
    const titulo = String(cfg?.titulo ?? '').trim();
    if (!titulo) continue;
    const slug = slugifyDossie(cfg?.slug || titulo);
    if (!slug) continue;
    mapa.set(slug, {
      slug,
      titulo,
      descricao: String(cfg?.descricao ?? '').trim(),
      itens: [],
    });
  }

  for (const item of catalogo) {
    if (!item.dossie) continue;
    const slug = slugifyDossie(item.dossie);
    if (!slug) continue;
    if (!mapa.has(slug)) {
      mapa.set(slug, {
        slug,
        titulo: item.dossie,
        descricao: '',
        itens: [],
      });
    }
    mapa.get(slug).itens.push(item);
  }

  return [...mapa.values()];
}
