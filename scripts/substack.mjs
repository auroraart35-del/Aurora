// Lê o RSS do Substack e acumula os textos em src/data/substack.json
import { readFile, writeFile } from 'node:fs/promises';
import { XMLParser } from 'fast-xml-parser';
import sanitize from 'sanitize-html';

const FEED = 'https://orgaoaurora.substack.com/feed';
const OUT = new URL('../src/data/substack.json', import.meta.url);
// O Substack costuma recusar (403) servidores do GitHub; o segundo endereço é um intermediário.
const fontes = [FEED, `https://api.allorigins.win/raw?url=${encodeURIComponent(FEED)}`];

async function baixar() {
  for (const url of fontes) {
    try {
      const r = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0', Accept: 'application/rss+xml' },
        signal: AbortSignal.timeout(30000),
      });
      const texto = await r.text();
      if (r.ok && texto.includes('<rss')) return texto;
      console.log(`${url}: resposta ${r.status}`);
    } catch (e) {
      console.log(`${url}: ${e.message}`);
    }
  }
}

const xml = await baixar();
if (!xml) {
  console.log('::warning::Não foi possível ler o feed do Substack. O site mantém os textos anteriores.');
  process.exit(0);
}

const itens = [new XMLParser({ htmlEntities: true }).parse(xml).rss.channel.item ?? []].flat();
const antigos = JSON.parse(await readFile(OUT, 'utf8'));
const mapa = new Map(antigos.map((p) => [p.id, p]));

for (const i of itens) {
  const id = new URL(i.link).pathname.split('/').filter(Boolean).pop().replace(/[^\w-]/g, '-');
  const html = sanitize(String(i['content:encoded'] ?? ''), {
    allowedTags: [...sanitize.defaults.allowedTags, 'img', 'figure', 'figcaption'],
    allowedAttributes: { a: ['href'], img: ['src', 'alt'] },
    exclusiveFilter: (f) => f.tag === 'a' && /subscribe|action=share/.test(f.attribs.href ?? ''),
  });
  const palavras = sanitize(html, { allowedTags: [], allowedAttributes: {} }).split(/\s+/).length;
  mapa.set(id, {
    id,
    titulo: String(i.title),
    resumo: String(i.description ?? ''),
    iso: new Date(i.pubDate).toISOString(),
    tempo: `${Math.max(1, Math.round(palavras / 200))} min`,
    html,
  });
}

const todos = [...mapa.values()].sort((a, b) => b.iso.localeCompare(a.iso));
await writeFile(OUT, JSON.stringify(todos, null, 2) + '\n');
console.log(`${todos.length} textos no arquivo.`);
