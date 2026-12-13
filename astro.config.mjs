// @ts-check
import { defineConfig } from 'astro/config';

// GitHub Pages: auroraart35-del.github.io/Aurora — CI passes ASTRO_BASE=/Aurora/
export default defineConfig({
  site: process.env.ASTRO_SITE ?? 'https://auroraart35-del.github.io',
  base: process.env.ASTRO_BASE ?? '/Aurora/',
});
