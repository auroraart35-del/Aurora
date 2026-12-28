/**
 * Canonicalizador de prosa — orgão aurora
 *
 * Uma única folha de estilo para todos os artigos. Recebe HTML bruto (colado
 * por redator, ou vindo de markdown) e devolve a
 * mesma estrutura canônica, com classes de gancho estáveis. A tipografia fica
 * em gazeta.css; o redator escreve só as tags básicas.
 *
 * Contrato de conteúdo (docs/leitor.md):
 *   p, h2, h3, h4, ul/ol/li, blockquote, hr, figure+figcaption, a, strong, em, sup
 *   - parágrafo só com imagem (ou link de imagem) vira <figure class="prosa-figa …">
 *   - parágrafo final de citação começando com "— " vira assinatura (footer)
 *   - blockquote no topo do texto é tratado como epígrafe
 *   - imagens ganham classe de porte pela largura intrínseca: cheia / media / micada
 *
 * Intocáveis: a[href^="#footnote"], [id^="footnote"], [data-footnote-ref],
 * [data-footnote-backref], section[data-footnotes] — são os ganchos do
 * LeitorTools (notas na lateral + citação).
 */
import { parseDocument } from "htmlparser2";
import { Element, Text } from "domhandler";
import { render } from "dom-serializer";

const MEDIA = new Set(["img", "iframe", "video", "audio", "svg", "picture", "canvas", "embed", "object", "source"]);
const BLOCO = new Set(["p", "div", "figure", "blockquote", "ul", "ol", "li", "hr", "section", "article", "h1", "h2", "h3", "h4", "h5", "h6", "pre", "table", "footer", "header", "aside", "address"]);
const ARQUIVO_MEDIA = /\.(jpe?g|png|gif|webp|avif|svg|bmp|mp4|webm|mov|ogg|mp3|m4a)(\?|#|$)/i;
const GUARDAR_ATTR = new Set(["href", "src", "id", "alt", "title", "width", "height", "srcset", "sizes", "loading", "decoding", "target", "rel", "lang", "dir", "start", "reversed", "colspan", "rowspan", "aria-label", "role"]);
const GUARDAR_CLASSE = new Set(["data-footnote-backref"]);
const RUIM = [/^thanks for reading!/i, /^discover more from /i, /^sign up[^.]*for free/i];
const SERIALIZAR = { encodeEntities: "utf8", selfClosingTags: ["img", "br", "hr", "source", "track", "wbr", "input"] };

const tag = (n) => n && (n.type === "tag" || n.type === "script" || n.type === "style");
const texto = (n) => (n.type === "text" ? n.data : (n.children || []).map(texto).join(""));

function buscar(root, filtro) {
  const out = [];
  (function anda(n) {
    (n.children || []).forEach((c) => { if (tag(c)) { if (filtro(c)) out.push(c); anda(c); } });
  })(root);
  return out;
}

function desanexar(n) {
  const p = n.parent;
  if (p && p.children) {
    const i = p.children.indexOf(n);
    if (i >= 0) p.children.splice(i, 1);
  }
  n.parent = null;
}

function novoElemento(nome, attribs = {}, pai) {
  const el = new Element(nome, attribs);
  el.children = [];
  if (pai) {
    el.parent = pai;
    (pai.children || (pai.children = [])).push(el);
  }
  return el;
}

/**
 * Runs colados: o feed quebra os runs em linhas e o texto de puro espaço é
 * descartado, então "Marcantonio)</strong> <strong>Artigo:" chegava como
 * "Marcantonio)Artigo:". O espaço vira um espaço só (não três, não zero) e
 * nada de espaço no início/fim do bloco — é assim em toda prosa do site.
 */
function espaciar(n) {
  if (!n.children) return;
  n.children = n.children.map((c) => (c.type === "text" && !c.data.trim() ? new Text(" ") : c));
  while (n.children.length && n.children[0].type === "text" && !n.children[0].data.trim()) n.children.shift();
  while (n.children.length && n.children[n.children.length - 1].type === "text" && !n.children[n.children.length - 1].data.trim()) n.children.pop();
}

/**
 * Notas de rodapé — âncoras e markdown na mesma forma canônica:
 *   section[data-footnotes] > ol > li[id=fn-N]   (nota)
 *   sup > a[data-footnote-ref][href=#fn-N]       (marcador no texto)
 *   a[data-footnote-backref][href=#fnref-N]      (volta, dentro da nota)
 * É o contrato que o LeitorTools lê para subir as notas à régua lateral.
 * Âncoras soltas do feed não podem ficar onde estão: o LeitorTools esconde o
 * pai de cada âncora, e um pai solto é o próprio texto do artigo.
 */
function tituloNotas(bloco) {
  const h = buscar(bloco, (n) => tag(n) && /^h[1-6]$/.test(n.name))[0]
    || novoElemento("h2", {}, bloco);
  h.name = "h2";
  h.attribs.class = "prosa-notas-titulo";
  h.children = [new Text("Notas")];
  // O rótulo vem depois da lista de notas; a régua lateral e o
  // telemóvel lêem "notas" ANTES das notas — o título é sempre o primeiro
  // filho da seção (comentário: "this should be on top").
  desanexar(h);
  h.parent = bloco;
  bloco.children.unshift(h);
  return h;
}

function normalizarNotas(doc) {
  // fonte markdown já chega na forma canônica: só o título é do site
  const pronta = buscar(doc, (n) => n.name === "section" && "data-footnotes" in n.attribs)[0];
  if (pronta) { tituloNotas(pronta); return; }

  const numero = (a) => {
    const m = /#footnote-(?:anchor-)?(\d+)\b/.exec(a.attribs.href || "");
    return m ? +m[1] : 0;
  };
  const refs = buscar(doc, (n) => n.name === "a" && /^#footnote-\d+$/.test(n.attribs.href || ""));
  const marcadores = buscar(doc, (n) => n.name === "a" && /^#footnote-anchor-\d+$/.test(n.attribs.href || ""));
  if (!refs.length && !marcadores.length) return;

  const bloco = novoElemento("section", { "data-footnotes": "" }, doc);
  const lista = novoElemento("ol", {}, bloco);

  const numeros = [...new Set(marcadores.map(numero).concat(refs.map(numero)))].filter(Boolean).sort((a, b) => a - b);
  for (const n of numeros) {
    const alvo = marcadores.find((a) => numero(a) === n);
    const nota = alvo ? (tag(alvo.parent) && alvo.parent.name !== "section" ? alvo.parent : null)
      : buscar(doc, (x) => x.attribs.id === `footnote-anchor-${n}`)[0];
    if (!nota) continue;
    desanexar(nota);
    if (alvo && nota.children.includes(alvo)) desanexar(alvo);
    nota.name = "li";
    nota.attribs.id = `user-content-fn-${n}`;
    (nota.children || (nota.children = [])).forEach((c) => { c.parent = nota; });
    nota.parent = lista;
    lista.children.push(nota);
    if (!buscar(nota, (c) => c.name === "p").length) {
      const p = novoElemento("p", {}, nota);
      const filhos = nota.children.filter((c) => c !== p);
      nota.children = [p];
      filhos.forEach((c) => { c.parent = p; });
      p.children = filhos.map((c) => (c.type === "text" ? (c.data.trim() ? new Text(c.data.replace(/\s+/g, " ")) : new Text(" ")) : c)).filter((c) => tag(c) || c.data.trim());
      espaciar(p);
    }
    const volta = novoElemento("a", {
      href: `#user-content-fnref-${n}`,
      "data-footnote-backref": "",
      "aria-label": `Back to reference ${n}`,
      class: "data-footnote-backref",
    }, nota);
    const paragrafo = buscar(nota, (c) => c.name === "p").pop();
    if (paragrafo && volta.parent !== paragrafo) {
      desanexar(volta);
      volta.parent = paragrafo;
      paragrafo.children.push(volta);
    }
    // U+FE0E força apresentação de texto (nunca emoji) neste glifo — dono, comentário 4
    volta.children.push(new Text("↩\uFE0E"));
  }

  for (const a of refs) {
    const n = numero(a);
    if (!n) continue;
    a.attribs.href = `#user-content-fn-${n}`;
    a.attribs.id = a.attribs.id || `user-content-fnref-${n}`;
    a.attribs["data-footnote-ref"] = "";
    (a.children || []).filter((c) => tag(c) && c.name === "sup").forEach((sup) => {
      const i = a.children.indexOf(sup);
      a.children.splice(i, 1, ...(sup.children || []));
      (sup.children || []).forEach((c) => { c.parent = a; });
    });
    const p = a.parent;
    if (tag(p) && p.name === "sup") continue;
    const i = (p.children || []).indexOf(a);
    if (i < 0) continue;
    const novo = new Element("sup", {});
    novo.children = [a];
    novo.parent = p;
    a.parent = novo;
    p.children.splice(i, 1, novo);
  }

  if (!lista.children.length) desanexar(bloco);
  else tituloNotas(bloco);
}

function temMidia(n) {
  return (n.children || []).some((c) => (tag(c) && (MEDIA.has(c.name) || linkMidia(c))) || temMidia(c));
}
const linkMidia = (n) => tag(n) && n.name === "a" && ARQUIVO_MEDIA.test(n.attribs?.href || "");

function temConteudo(n) {
  if (!tag(n)) return false;
  if (MEDIA.has(n.name) || n.name === "hr" || n.name === "br") return true;
  if (n.attribs?.id) return true;
  if (n.name === "a" && n.attribs?.href) return true;
  if ((n.children || []).some((c) => c.type === "text" && c.data.trim())) return true;
  return (n.children || []).some(temConteudo);
}

function limpar(n) {
  const a = n.attribs || {};
  for (const k of Object.keys(a)) {
    if (k === "style") delete a[k];
    else if (GUARDAR_ATTR.has(k) || k.startsWith("data-footnote")) continue;
    else delete a[k];
  }
  if (a.class) {
    const keep = a.class.split(/\s+/).filter((c) => GUARDAR_CLASSE.has(c));
    if (keep.length) a.class = keep.join(" ");
    else delete a.class;
  }
}

function limparPreservandoNotas(n) {
  if (tag(n)) {
    if (n.name === "section" && "data-footnotes" in n.attribs) return;
    limpar(n);
  }
  (n.children || []).forEach(limparPreservandoNotas);
}

function classe(n, ...nomes) {
  const atuais = (n.attribs.class || "").split(/\s+/).filter(Boolean);
  n.attribs.class = [...new Set([...atuais, ...nomes])].join(" ");
}

function posOrdem(node, fn) {
  // snapshot: fn pode remover/splicar filhos durante a travessia
  [...(node.children || [])].forEach((c) => { if (c.children) posOrdem(c, fn); fn(c, node); });
}

function substituir(pai, i, nos) {
  pai.children.splice(i, 1, ...nos);
  nos.forEach((c) => { c.parent = pai; });
}

function intrinsecos(img) {
  const n = (v) => (Number.isFinite(parseInt(v, 10)) && parseInt(v, 10) > 0 ? parseInt(v, 10) : 0);
  let w = n(img.attribs.width);
  let h = n(img.attribs.height);
  const src = img.attribs.src || "";
  if (!w) {
    for (const p of [/_(\d{2,5})x(\d{2,5})[._-]/, /resize:fit:(\d{2,5}):(\d{2,5})/, /w_(\d{2,5}),h_(\d{2,5})/, /\/(\d{2,5})x(\d{2,5})\//, /-(\d{3,4})x(\d{3,4})\./]) {
      const m = p.exec(src);
      if (m) { w = +m[1]; h = +m[2]; break; }
    }
  }
  return { w, h };
}

function porte(img) {
  const { w } = intrinsecos(img);
  if (!w || w >= 900) return "prosa-figa--cheia";
  if (w >= 380) return "prosa-figa--media";
  return "prosa-figa--micada";
}

function marcarFigura(fig, img) {
  classe(fig, "prosa-figa", porte(img));
  const { w, h } = intrinsecos(img);
  if (w && h) img.attribs.style = `aspect-ratio: ${w} / ${h}`;
  // legenda escrita como alt (markdown do CMS: ![legenda](/uploads/arquivo.jpg))
  // vira figcaption; textos importados podem já trazer a legenda no parágrafo seguinte
  const temLegenda = (fig.children || []).some((c) => tag(c) && c.name === "figcaption");
  const alt = (img.attribs.alt || "").trim();
  if (!temLegenda && alt) novoElemento("figcaption", {}, fig).children = [new Text(alt)];
  (fig.children || []).forEach((c) => { if (tag(c) && c.name === "figcaption") classe(c, "prosa-legenda"); });
  const link = (fig.children || []).find((c) => linkMidia(c));
  if (link) classe(link, "prosa-figa-link");
}

const filhoUnicoMidia = (n) => {
  const fs = (n.children || []).filter((c) => c.type === "text" ? c.data.trim() : tag(c));
  if (fs.length !== 1) return null;
  const c = fs[0];
  if (tag(c) && c.name === "img") return c;
  if (linkMidia(c)) {
    const netos = (c.children || []).filter((g) => tag(g) && g.name === "img");
    return netos.length === 1 ? netos[0] : null;
  }
  return null;
};

export function normalizarProsa(html) {
  if (!html || !html.trim()) return "";
  const doc = parseDocument(html, { recognizeSelfClosing: true });
  // notas primeiro: os pais das âncoras somem quando os embrulhos são abertos
  normalizarNotas(doc);
  (doc.children || []).forEach(limparPreservandoNotas);

  // 1. poda: nós sem conteúdo, comentários e blocos de assinatura do feed
  posOrdem(doc, (n, pai) => {
    if (pai.children) {
      const i = pai.children.indexOf(n);
      if (i < 0) return;
      if (n.type === "comment") { pai.children.splice(i, 1); return; }
      if (tag(n) && !temConteudo(n)) { pai.children.splice(i, 1); return; }
      if (tag(n) && (n.name === "div" || n.name === "p" || n.name === "section") && RUIM.some((r) => r.test(texto(n).trim()))) pai.children.splice(i, 1);
    }
    if (n.children) espaciar(n);
  });


  // 2. descasca divs: wrapper de bloco/mídia vira os próprios filhos; div de texto vira p
  posOrdem(doc, (n, pai) => {
    if (!tag(n) || n.name !== "div" || !pai.children) return;
    const i = pai.children.indexOf(n);
    if (i < 0) return;
    const netos = (n.children || []).filter((c) => c.type === "text" || tag(c));
    if (pai.name === "a") { substituir(pai, i, netos); return; }
    const bloco = netos.some((g) => tag(g) && (BLOCO.has(g.name) || MEDIA.has(g.name) || g.name === "a"));
    if (bloco) substituir(pai, i, netos);
    else n.name = "p";
  });


  // 3. parágrafo só com imagem => figura; imagem solta no topo => figura
  posOrdem(doc, (n, pai) => {
    if (!tag(n)) return;
    if (n.name === "img" && (!tag(pai) || pai.name === "div" || pai.name === "p")) {
      const i = (pai.children || []).indexOf(n);
      if (i < 0) return;
      const fig = new Element("figure", {});
      fig.parent = pai;
      n.parent = fig;
      pai.children.splice(i, 1, fig);
      fig.children = [n];
      marcarFigura(fig, n);
      return;
    }
    if (n.name !== "p" && n.name !== "div") return;
    const img = filhoUnicoMidia(n);
    if (!img) return;
    const i = pai.children.indexOf(n);
    if (i < 0) return;
    if (n.name !== "figure") n.name = "figure";
    marcarFigura(n, img);
  });


  // 4. figuras já declaradas
  posOrdem(doc, (n) => {
    if (!tag(n) || n.name !== "figure") return;
    const img = (n.children || []).find((c) => tag(c) && c.name === "img") || (n.children || []).find(linkMidia)?.children?.find((c) => tag(c) && c.name === "img");
    if (img) marcarFigura(n, img);
  });

  // 4b. legenda órfã: o parser fecha <a>/<figure> no <img> (regra do HTML5),
  //     então <figcaption> aparece colado depois da figura. Costura de volta.
  //     Legenda escrita como parágrafo só em itálico também vira figcaption.
  posOrdem(doc, (n, pai) => {
    if (!tag(n) || !pai.children) return;
    const fs = pai.children;
    const legendaDentro = (fig) => (fig.children || []).some((c) => tag(c) && c.name === "figcaption");
    const soItalico = (p) => {
      const kids = (p.children || []).filter((c) => c.type === "text" ? c.data.trim() : tag(c));
      return kids.length === 1 && tag(kids[0]) && kids[0].name === "em";
    };
    for (let i = 0; i < fs.length - 1; i++) {
      const a = fs[i];
      const b = fs[i + 1];
      if (!tag(a) || a.name !== "figure" || legendaDentro(a)) continue;
      const optica = tag(b) && b.name === "figcaption";
      const italica = tag(b) && b.name === "p" && soItalico(b);
      if (!optica && !italica) continue;
      fs.splice(i + 1, 1);
      if (italica) { b.name = "figcaption"; b.children = (b.children || []).filter((c) => tag(c)); }
      (a.children || (a.children = [])).push(b);
      b.parent = a;
      if (!a.attribs.class) {
        const img = (a.children || []).find((c) => tag(c) && c.name === "img");
        if (img) marcarFigura(a, img);
      }
      classe(b, "prosa-legenda");
    }
  });


  // 5. citações, títulos, divisores, listas
  posOrdem(doc, (n) => {
    if (!tag(n)) return;
    if (n.name === "blockquote") {
      classe(n, "prosa-citacao");
      const ps = (n.children || []).filter((c) => tag(c) && (c.name === "p" || c.name === "div"));
      const ultimo = ps[ps.length - 1];
      if (ultimo && ps.length > 1 && /^[—–-]\s/.test(texto(ultimo).trim())) { ultimo.name = "footer"; classe(ultimo, "prosa-citacao-autor"); }
    }
    if (/^h[1-6]$/.test(n.name)) {
      if (n.name === "h1") n.name = "h2";
      classe(n, "prosa-titulo", `prosa-titulo-${n.name}`);
    }
    if (n.name === "hr") classe(n, "prosa-divisor");
    if (n.name === "ul" || n.name === "ol") classe(n, "prosa-lista");
    if (n.name === "pre") classe(n, "prosa-codigo");
    if (n.name === "table") classe(n, "prosa-tabela");
  });


  // 6. abertura e epígrafe (ordem dos blocos de topo)
  // 5b. embrulhos: p/div só com blocos dentro => abre (figura não vive dentro de p)
  posOrdem(doc, (n, pai) => {
    if (!tag(n) || (n.name !== "p" && n.name !== "div") || !pai.children) return;
    const fs = (n.children || []).filter((c) => c.type === "text" ? c.data.trim() : tag(c));
    if (!fs.length || !fs.every((c) => tag(c) && BLOCO.has(c.name))) return;
    const i = pai.children.indexOf(n);
    if (i < 0) return;
    substituir(pai, i, fs);
  });

  const raizes = (doc.children || []).filter((c) => tag(c) && temConteudo(c));
  const primeiro = raizes.find((n) => n.name === "p");
  if (primeiro) classe(primeiro, "prosa-abertura");
  const primeiraCitacao = raizes.find((n) => n.name === "blockquote");
  if (primeiraCitacao && raizes[0] === primeiraCitacao) classe(primeiraCitacao, "prosa-citacao--abertura");

  return raizes.map((n) => render(n, SERIALIZAR)).join("");
}

export default normalizarProsa;
