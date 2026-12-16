import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const ensaios = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/ensaios' }),
  schema: z.object({
    titulo: z.string(),
    resumo: z.string().optional(),
    autor: z.string().optional(),
    data: z.coerce.date(),
    edicao: z.string().optional(),
    dossie: z.string().optional(),
    tag: z.string().optional(),
    destaque: z.boolean().optional(),
    notas: z.string().optional(),
  }),
});

export const collections = { ensaios };
