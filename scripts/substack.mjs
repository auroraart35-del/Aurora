// Lê o RSS do Substack e acumula os textos em src/data/substack.json
//
// Este script é a boca de entrada do leitor: o HTML que ele grava é o que
// src/data/prosa.js canoniciza e o que src/components/LeitorArtigo.astro
// renderiza. A lista de tags e atributos abaixo é o contrato de entrada da
// folha única de artigo — o que não estiver aqui não chega ao site. O markdown
// dos ensaios (acervo/CMS) entra pelo mesmo canonicalizador: uma só folha para
// todo texto. Contrato de redator: docs/leitor.md
import { readFile, writeFile } from 'node:fs/promises';
import { XMLParser } from 'fast-xml-parser';
import sanitize from 'sanitize-html';

const FEED = 'https://orgaoaurora.substack.com/feed';
const OUT = new URL('../src/data/substack.json', import.meta.url);
// O Substack costuma recusar (403) servidores do GitHub; o segundo endereço é um intermediário.
const fontes = [FEED, `https://api.allorigins.win/raw?url=${encodeURIComponent(FEED)}`];

// O que o leitor sabe ler: as tags básicas de texto (a lista padrão do
// sanitize-html, que inclui section/sup/ol/li — a estrutura das notas) mais
// <img>. Tudo o que é cromo do Substack (botão de assinatura, campo de e-mail,
// ícone, <picture>/<source> com srcset) fica de fora.
const tags = [...sanitize.defaults.allowedTags, 'img'];
const cromo = /cta-caption|button-wrapper|fake-input|email-input|subscription|paywall|post-footer|reaction/i;
const politica = {
  allowedTags: tags,
  allowedAttributes: {
    a: ['href'],
    img: ['src', 'alt', 'width', 'height'],
    blockquote: ['cite'],
  },
  selfClosing: ['img', 'br', 'hr'],
  exclusiveFilter: (f) => {
    // âncoras de assinatura/compartilhamento e as caixas de inscrição do feed
    if (f.tag === 'a' && /subscribe|action=share|\/share\b/.test(f.attribs.href ?? '')) return true;
    if (f.tag === 'div' && cromo.test(f.attribs.class ?? '')) return true;
    return false;
  },
};

// O feed serve a imagem por um endereço de transformação:
//   …/image/fetch/$s_!RBPF!,w_1456,…/<original codificado>
// O token $s_!…! é de sessão. Sem ele, o mesmo serviço entrega o arquivo
// otimizado (f_auto/q_auto, largura limitada) por endereço estável — testado:
// 200 em todas as variantes, ~27 KB contra ~128 KB do arquivo cru do S3.
const LARGURA_MAX = 1456;
const transformador = /substackcdn\.com\/image\/fetch\/(.*)\/(https(?:%3A%2F%2F|:\/\/)[^/]+)$/;
function midiaLimpa(src) {
  if (!src) return src;
  const m = src.match(transformador);
  if (!m) return src;
  const tokens = m[1].split(',').filter((t) => !/^\$s_/.test(t) && !/^w_/.test(t) && t !== 'c_limit');
  return `https://substackcdn.com/image/fetch/w_${LARGURA_MAX},c_limit,${tokens.join(',')}/${m[2]}`;
}

// width/height alimentam o porte da figura (prosa-figa--*) e a proporção da
// caixa: sem eles a imagem salta na página enquanto carrega.
function medidas(imgTag, url) {
  const w = +(imgTag.match(/\bwidth="(\d+)"/)?.[1] ?? 0);
  const h = +(imgTag.match(/\bheight="(\d+)"/)?.[1] ?? 0);
  if (w && h) return { w, h };
  const t = url.match(/_(\d{2,5})x(\d{2,5})\.\w{2,5}$/);
  return t ? { w: +t[1], h: +t[2] } : { w: 0, h: 0 };
}

function fotos(html) {
  return html.replace(/<img[^>]*>/g, (tag) => {
    const src = midiaLimpa(tag.match(/\bsrc="([^"]+)"/)?.[1] ?? '');
    const { w, h } = medidas(tag, src);
    const alt = (tag.match(/\balt="([^"]*)"/)?.[1] ?? '').replace(/"/g, '&quot;');
    return `<img src="${src}" alt="${alt}"${w ? ` width="${w}"` : ''}${h ? ` height="${h}"` : ''} loading="lazy" decoding="async">`;
  });
}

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
let antigos = [];
try {
  antigos = JSON.parse(await readFile(OUT, 'utf8'));
} catch {
  antigos = [];
}
const mapa = new Map(antigos.map((p) => [p.id, p]));

let novos = 0, atualizados = 0, ignorados = 0;
for (const i of itens) {
  try {
    const link = String(i.link ?? '').trim();
    if (!link) throw new Error('item sem link');
    const id = new URL(link).pathname.split('/').filter(Boolean).pop().replace(/[^\w-]/g, '-');
    const bruto = String(i['content:encoded'] ?? i.content ?? '');
    const html = fotos(sanitize(bruto, politica)).trim();
    if (!html) throw new Error('texto vazio depois da limpeza');
    const palavras = sanitize(html, { allowedTags: [], allowedAttributes: {} }).split(/\s+/).length;
    const data = new Date(i.pubDate);
    const registro = {
      id,
      titulo: String(i.title ?? '').trim(),
      resumo: String(i.description ?? '').trim(),
      iso: Number.isNaN(data.getTime())
        ? (mapa.get(id)?.iso ?? new Date(0).toISOString())
        : data.toISOString(),
      tempo: `${Math.max(1, Math.round(palavras / 200))} min`,
      link,
      html,
    };
    const antes = mapa.get(id);
    if (!antes) novos++;
    else if (antes.html !== registro.html || antes.titulo !== registro.titulo) atualizados++;
    mapa.set(id, registro);
  } catch (e) {
    ignorados++;
    console.log(`::warning::item do feed ignorado: ${e.message}`);
  }
}

const todos = [...mapa.values()].sort((a, b) => b.iso.localeCompare(a.iso));
await writeFile(OUT, JSON.stringify(todos, null, 2) + '\n');
console.log(`${todos.length} textos no arquivo (${novos} novos, ${atualizados} atualizados, ${ignorados} ignorados).`);
