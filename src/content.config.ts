import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const journal = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/journal' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      pubDate: z.coerce.date(),
      draft: z.boolean().default(false),
      cover: image().optional(),
      coverAlt: z.string().optional(),
    })
      .refine((data) => !data.cover || Boolean(data.coverAlt?.trim()), {
        message: 'coverAlt is required when cover is set',
        path: ['coverAlt'],
      }),
});

const artifacts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/artifacts' }),
  schema: ({ image }) => {
    const base = z.object({
      title: z.string(),
      sector: z.string(),
      startDate: z.coerce.date(),
      endDate: z.coerce.date(),
      featured: z.boolean().default(false),
      draft: z.boolean().default(false),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      repo: z.url().optional(),
      url: z.url().optional(),
      urlLabel: z.string().optional(),
    });

    return z.discriminatedUnion('category', [
      base.extend({
        category: z.literal('personal'),
        priority: z.number().int(),
      }),
      base.extend({
        category: z.literal('professional'),
        position: z.string(),
      }),
    ]).refine((data) => !data.cover || Boolean(data.coverAlt?.trim()), {
      message: 'coverAlt is required when cover is set',
      path: ['coverAlt'],
    });
  },
});

export const collections = { journal, artifacts };
