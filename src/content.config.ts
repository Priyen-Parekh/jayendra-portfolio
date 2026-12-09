import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Insights articles live in src/content/insights as Markdown files.
 * The file name becomes the address: how-to-prepare-for-an-interview.md
 * is published at /insights/how-to-prepare-for-an-interview.
 */
const insights = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/insights' }),
  schema: z.object({
    title: z.string(),
    description: z.string().max(170, 'Keep the description under 170 characters for search results.'),
    audience: z.enum(['employers', 'candidates']),
    publishDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

export const collections = { insights };
