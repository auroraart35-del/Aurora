// Mobile-first payload guard (debug mobile-safari-blank-render): rewrite
// markdown image shorthand `![alt](/uploads/...)` into explicit HTML <img>
// tags carrying loading="lazy" decoding="async" + intrinsic width/height, so
// article bodies deliver lazy, dimension-constrained images. Sätteri (Astro 7
// default markdown processor) passes raw HTML through unchanged.
// Run: node scripts/md-img-lazy.mjs
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const dims = new Map();
async function sizeOf(src) {
  if (dims.has(src)) return dims.get(src);
  try {
    const file = join(process.cwd(), 'public', src.replace(/^\//, ''));
    const { width, height } = await sharp(file, { animated: false }).metadata();
    dims.set(src, width && height ? { width, height } : null);
    return dims.get(src);
  } catch {
    dims.set(src, null);
    return null;
  }
}

function* mdFiles(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* mdFiles(p);
    else if (e.name.endsWith('.md')) yield p;
  }
}

let changed = 0;
for (const file of mdFiles('src/content')) {
  const src = readFileSync(file, 'utf8');
  const lines = src.split('\n');
  let touched = 0;
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^!\[([^\]]*)\]\((\/[^)\s]+)\)\s*$/);
    if (!m) continue;
    const [, alt, path] = m;
    const dimsHere = await sizeOf(path);
    const wh = dimsHere ? ` width="${dimsHere.width}" height="${dimsHere.height}"` : '';
    lines[i] = `<img src="${path}" alt="${alt.replaceAll('"', '&quot;')}" loading="lazy" decoding="async"${wh} />`;
    touched++;
  }
  if (touched) {
    writeFileSync(file, lines.join('\n'));
    changed++;
    console.log(`${file}: ${touched} image tags rewritten with lazy + dimensions`);
  }
}
console.log(`done; ${changed} file(s) changed`);
