// Bake the deterministic runtime filters into static assets (perf phase
// 2026-12-16, owner directive: keep every feature, kill the per-paint cost).
//
// The no-GPU crawl came from two runtime filter chains:
//   1. .layer-wrap { filter: url(#print-fx) } — 2x feTurbulence + 2x
//      feDisplacementMap over the whole sheet on every repaint.
//   2. duotone media — saturate(0) brightness(1.05) contrast(k) url(#dither-3)
//      + mix-blend-mode: screen painted over big image surfaces.
// Both are deterministic (fixed seeds / fixed tables), so they are baked here:
//   - duotone: the exact CSS chain is applied per pixel and composited with
//     the surface's violet backing at the element opacity -> *-duotone.* files;
//     the CSS for those images drops filter/blend/opacity (same look).
//   - print grain: the turbulence character becomes a tileable neutral-grey
//     mottle (src/styles/print-grain.png) overlaid on .layer-wrap.
// stamp-fx stays a runtime filter on purpose (small elements, cheap).
//
// Idempotent: duotone always reads the ORIGINAL file, never a *-duotone one.
// Re-run after swapping a source image: node scripts/bake-media.mjs
import sharp from 'sharp';
import { readFileSync, writeFileSync, statSync, existsSync } from 'node:fs';

// the violet fills are theme-constant (dark mode keeps them dark on purpose),
// so the baked screen composite is valid in both themes
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

async function bakeDuotone(src, out, { contrast, backing, opacity }) {
  const B = hex(backing);
  const { data, info } = await sharp(src).raw().toBuffer({ resolveWithObject: true });
  const hasA = info.channels === 4;
  const stride = hasA ? 4 : 3;
  const outBuf = Buffer.alloc(info.width * info.height * stride);
  const keep = 1 - opacity;
  for (let i = 0; i < data.length; i += info.channels) {
    let r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255;
    if (hasA) {
      // flatten any alpha onto the backing first (portraits are opaque; this
      // keeps the composite honest if a source ever ships one)
      const a = data[i + 3] / 255;
      r = a * r + (1 - a) * B[0]; g = a * g + (1 - a) * B[1]; b = a * b + (1 - a) * B[2];
    }
    // saturate(0) -> brightness(1.05) -> contrast(k)   (CSS filter order, sRGB)
    let y = (0.2126 * r + 0.7152 * g + 0.0722 * b) * 1.05;
    y = (y - 0.5) * contrast + 0.5;
    y = Math.min(1, Math.max(0, y));
    // dither-3 is an SVG filter: color-interpolation-filters defaults to
    // linearRGB, so its discrete table (0.1 0.55 1) thresholds LINEAR values
    // and emits linear ones — the page shows them converted back to sRGB
    // (~89/196/255). Quantising in sRGB instead made the bake visibly darker.
    const yl = y > 0.04045 ? Math.pow((y + 0.055) / 1.055, 2.4) : y / 12.92;
    const ql = yl < 1 / 3 ? 0.1 : yl < 2 / 3 ? 0.55 : 1;
    const q = ql > 0.0031308 ? 1.055 * Math.pow(ql, 1 / 2.4) - 0.055 : 12.92 * ql;
    // mix-blend-mode: screen over the backing (sRGB), then the element opacity
    for (let c = 0; c < 3; c++) {
      const s = 1 - (1 - q) * (1 - B[c]);
      outBuf[i + c] = Math.round(255 * (opacity * s + keep * B[c]));
    }
    if (hasA) outBuf[i + 3] = 255;
  }
  // lossless palette PNG: the result is a 3-level image — JPEG would ring the
  // hard dither steps into thousands of near-colours and quad the file size
  const enc = sharp(outBuf, { raw: { width: info.width, height: info.height, channels: stride } });
  await enc.png({ palette: true, colours: 8, compressionLevel: 9 }).toFile(out);
  const kb = Math.round(statSync(out).size / 1024);
  console.log(`duotone ${src} -> ${out} (${info.width}x${info.height}, ${kb}KB)`);
}

// ---- tileable print grain (the baked print-fx texture) ----
// periodic value noise: the lattice wraps at `period`, so the tile seams.
// wavelengths echo print-fx: sheet ~77px (baseFrequency 0.013), drift ~125px
// + ~62px (baseFrequency 0.008, numOctaves 2).
function lattice(seed, period) {
  const rnd = (x, y) => {
    let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 987642073)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
  const w = (x, y) => rnd(((x % period) + period) % period, ((y % period) + period) % period);
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const n00 = w(xi, yi), n10 = w(xi + 1, yi), n01 = w(xi, yi + 1), n11 = w(xi + 1, yi + 1);
    const top = n00 + (n10 - n00) * u;
    return top + (n01 + (n11 - n01) * u - top) * v;
  };
}

async function bakeGrain() {
  const S = 256;
  const sheet = lattice(0, 7);  // ~73px cells
  const drift1 = lattice(7, 4); // ~128px cells
  const drift2 = lattice(7, 8); // ~64px cells
  const buf = Buffer.alloc(S * S * 4);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const u = x / S, v = y / S;
      const n = 0.55 * sheet(u * 7, v * 7) + 0.45 * (0.66 * drift1(u * 4, v * 4) + 0.34 * drift2(u * 8, v * 8));
      const grain = Math.abs(n - 0.5) * 2; // mottle, zero-mean-ish
      const i = (y * S + x) * 4;
      buf[i] = buf[i + 1] = buf[i + 2] = 128; // neutral grey: works on cream AND on night violet
      buf[i + 3] = Math.round(grain * 255);
    }
  }
  await sharp(buf, { raw: { width: S, height: S, channels: 4 } }).png().toFile('src/styles/print-grain.png');
  console.log(`grain tile -> src/styles/print-grain.png (${Math.round(statSync('src/styles/print-grain.png').size / 1024)}KB)`);
}

// ---- jobs ----
const DUOTONE_JOBS = [
  // .lead-fig (home) — band-deep backing, contrast(1.35), opacity .9
  ['src/assets/img/press.jpg', 'src/assets/img/press-duotone.png', { contrast: 1.35, backing: '#150048', opacity: 0.9 }],
  // .plate hero (contato / publicações) — band backing, contrast(1.35), opacity .9
  ['src/assets/img/rio-night.jpg', 'src/assets/img/rio-night-duotone.png', { contrast: 1.35, backing: '#200069', opacity: 0.9 }],
  ['src/assets/img/metodo.jpg', 'src/assets/img/metodo-duotone.png', { contrast: 1.35, backing: '#200069', opacity: 0.9 }],
];

// muertos rotator (.inspo .face) — band-deep backing, contrast(1.3), opacity .92.
// muertos.json is rewired to the baked siblings (raw-text edit keeps its formatting).
const MUERTOS = 'src/data/muertos.json';

for (const [src, out, opts] of DUOTONE_JOBS) await bakeDuotone(src, out, opts);

let raw = readFileSync(MUERTOS, 'utf8');
for (const m of JSON.parse(raw)) {
  // tolerate any past state of the pointer (original ext, -duotone.jpg, -duotone.png)
  const stripped = m.img.replace(/-duotone\.\w+$/, '');
  const base = stripped.replace(/\.\w+$/, '');
  const target = `${base}-duotone.png`;
  const orig = ['.jpg', '.webp', '.png'].map((e) => `public${base}${e}`).find((p) => existsSync(p));
  if (!orig) { console.error(`sem fonte para ${m.img}`); process.exitCode = 1; continue; }
  await bakeDuotone(orig, `public${target}`, { contrast: 1.3, backing: '#150048', opacity: 0.92 });
  if (m.img !== target) raw = raw.split(`"${m.img}"`).join(`"${target}"`);
}
writeFileSync(MUERTOS, raw);

await bakeGrain();
console.log('done — commit the baked files + the muertos.json/import rewiring together');