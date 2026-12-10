import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Daily notes (lab-notebook entries): one file per day, named YYYY-MM-DD.md. The date comes from the filename.
const notes = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/notes' }),
  schema: z.object({
    title: z.string().optional(), // optional one-line headline for the day
    summary: z.string().optional(), // 1-2 sentence brief shown in lists; the full note opens on its own page
    tags: z.array(z.string()).default([]),
    models: z.array(z.string()).default([]), // models / tools touched that day
  }),
});

// Experiments: longer write-ups of one thing tried, with a verdict.
const experiments = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/experiments' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string(),
    hypothesis: z.string().optional(), // what I expected / wanted to find out
    verdict: z.string().optional(), // one-line result, shown on the card
    status: z.enum(['running', 'worked', 'mixed', 'failed']).default('running'),
    tags: z.array(z.string()).default([]),
    models: z.array(z.string()).default([]),
    order: z.number().optional(), // tie-break for experiments on the same date (lower = earlier)
    link: z.string().url().optional(), // repo, demo, or source
    draft: z.boolean().default(false),
  }),
});

export const collections = { notes, experiments };
