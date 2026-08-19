import { defineCollection } from 'astro:content';
// `z` re-exported from 'astro:content' is deprecated and scheduled for removal.
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

/** Maps to the capability palette inherited from markware.gr/v2. */
export const ACCENTS = [
  'web',
  'software',
  'cloud',
  'ai',
  'automation',
  'spark',
  'mobile',
] as const;

/**
 * Projects shown in the work slider on the landing page.
 *
 * Trimmed to what a card actually renders. There are no case-study pages, so
 * the long-form fields (challenge, solution, capabilities, services, per-project
 * technology lists) are gone rather than sitting unused in the frontmatter.
 */
const work = defineCollection({
  loader: glob({ base: './src/content/work', pattern: '**/[^_]*.md' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** The live product. Cards link straight to it. */
      url: z.url(),
      /** One line, under the title. */
      shortDescription: z.string().max(120),
      /** Display chips. The card shows the first three. */
      tags: z.array(z.string()).default([]),

      /** Which coded interface panel to draw. */
      surface: z.enum(['versioncontrol', 'plugandplay', 'geomix', 'funded', 'fire']).optional(),
      accent: z.enum(ACCENTS).default('spark'),
      /** A real screenshot, which takes precedence over the coded panel. */
      coverImage: image().optional(),

      featured: z.boolean().default(false),
      order: z.number().int().default(99),
      draft: z.boolean().default(false),
    }),
});

export const collections = { work };
