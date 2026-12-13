import rss from '@astrojs/rss';
import { site } from '../data/site.js';
import { getCatalogoEnsaios } from '../data/ensaios.js';

export async function GET(context) {
  const base = import.meta.env.BASE_URL;
  const ensaios = await getCatalogoEnsaios(base);

  const origin = context.site ?? 'https://auroraart35-del.github.io';
  const siteUrl = new URL(base, origin).toString();

  return rss({
    title: site.nome,
    description: 'Coletivo anônimo e revista digital. Publicação semanal às 05:00 BRT. Arquivo aberto, consulta livre.',
    site: siteUrl,
    items: ensaios.map((item) => ({
      title: item.titulo,
      pubDate: item.pubDate,
      author: item.autor || site.nome,
      description: item.resumo || item.titulo,
      link: item.url,
      ...(item.dossie ? { categories: [item.dossie] } : {}),
    })),
    customData: '<language>pt-BR</language>',
  });
}
