// One-time payload optimization for mobile-first delivery (debug session
// mobile-safari-blank-render, cause H3): no referenced raster may ship over
// 400 KB. Heroes are downsized at source; heavy uploads get a .jpg sibling
// (originals kept — nothing is deleted). Re-run with: node scripts/optimize-images.mjs
import sharp from 'sharp';
import { statSync, renameSync } from 'node:fs';

const Q = 84;

async function encode(src, out, { width, quality = Q } = {}) {
  const before = statSync(src).size;
  const tmp = `${out}.tmp`;
  let img = sharp(src, { animated: false });
  if (width) img = img.resize({ width, withoutEnlargement: true });
  await img.flatten({ background: '#fff8f7' }).jpeg({ quality }).toFile(tmp);
  renameSync(tmp, out);
  const size = statSync(out).size;
  console.log(`${src} -> ${out}: ${Math.round(before / 1024)}KB -> ${Math.round(size / 1024)}KB (cap 400KB: ${size < 400000 ? 'OK' : 'OVER'})`);
}

const jobs = [
  ['src/assets/img/press.jpg', 'src/assets/img/press.jpg', { width: 1600 }],
  ['src/assets/img/metodo.jpg', 'src/assets/img/metodo.jpg', { width: 1600 }],
  ['src/assets/img/rio-night.jpg', 'src/assets/img/rio-night.jpg', { width: 1600 }],
  ['public/uploads/china-2.jpg', 'public/uploads/china-2.jpg', {}],
  ['public/uploads/china-14.png', 'public/uploads/china-14.jpg', {}],
  ['public/uploads/china-15.png', 'public/uploads/china-15.jpg', {}],
  ['public/uploads/china-16.png', 'public/uploads/china-16.jpg', {}],
  ['public/uploads/china-17.png', 'public/uploads/china-17.jpg', {}],
  ['public/uploads/imagem_2026-12-13_125821778.png', 'public/uploads/imagem_2026-12-13_125821778.jpg', { width: 720, quality: 86 }],
  ['public/uploads/imagem_2026-12-12_150137788.png', 'public/uploads/imagem_2026-12-12_150137788.jpg', { quality: 86 }],
];

for (const [src, out, opts] of jobs) {
  try {
    await encode(src, out, opts);
  } catch (e) {
    console.error(`FAILED ${src}: ${e.message}`);
    process.exitCode = 1;
  }
}
