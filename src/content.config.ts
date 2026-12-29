import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * Strict schema for portfolio projects (both personal and work).
 *
 * Adding a new project only requires creating a `.md` file inside
 * `src/content/projects/` that satisfies these fields — Astro validates
 * every file at build time and generates full TypeScript types.
 */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    techStack: z.array(z.string()).min(1),
    date: z.coerce.date(),
    /** Optional display label instead of formatted `date` (e.g. "Current", "Previous Work") */
    dateLabel: z.string().optional(),
    /** Separates commercial work experience from personal GitHub projects */
    category: z.enum(['personal', 'work']).default('personal'),
    repoUrl: z.string().url().optional(),
    liveUrl: z.string().url().optional(),
    featured: z.boolean().default(false),
  }),
});

export const collections = { projects };
