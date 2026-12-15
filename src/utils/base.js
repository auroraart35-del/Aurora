/**
 * BASE_URL chega sem a barra final quando o CI do Pages passa o `base_path`
 * do configure-pages como veio (ex.: "/Aurora"). Toda concatenação manual
 * base+rota (`${base}acervo/`, capas, og:image) assume a barra — normaliza
 * uma vez, aqui, em vez de consertar sítio a sítio.
 */
const cru = import.meta.env.BASE_URL ?? '/';

export const base = cru.endsWith('/') ? cru : `${cru}/`;