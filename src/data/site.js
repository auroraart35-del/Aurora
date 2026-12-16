/**
 * Site data — Aurora Coletivo.
 *
 * Configuração do site (nome, Substack, e-mail, rodapé…) vem de site.json,
 * editado no Pages CMS. Os artigos vivem na coleção `ensaios`
 * (`src/content/ensaios/`, também editada no Pages CMS) — o import do
 * Substack foi removido em 2026-12-16: o CMS é a única fonte de textos.
 */
import siteConfig from './site.json';

export const site = { ...siteConfig };