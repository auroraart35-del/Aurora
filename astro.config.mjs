// @ts-check
import { defineConfig } from 'astro/config';

// GitHub Pages: auroraart35-del.github.io/Aurora — CI passes ASTRO_BASE=/Aurora/
export default defineConfig({
  base: process.env.ASTRO_BASE ?? '/Aurora/',
});
