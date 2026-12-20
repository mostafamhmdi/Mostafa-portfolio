import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const langSchema = z.enum(['en', 'fa']);

const metricSchema = z.object({
  label: z.string(),
  value: z.string(),
});

const galleryItemSchema = z.object({
  src: z.string(),
  alt: z.string(),
  caption: z.string().optional(),
});

const architectureStepSchema = z.object({
  step: z.string(),
  detail: z.string(),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: z.object({
    lang: langSchema,
    slugKey: z.string(),
    title: z.string(),
    tagline: z.string(),
    summary: z.string(),
    category: z.enum(['nlp', 'audio', 'vision', 'data']),
    year: z.string(),
    featured: z.boolean(),
    order: z.number(),
    metrics: z.array(metricSchema),
    stack: z.array(z.string()),
    repoUrl: z.string().optional(),
    huggingfaceUrl: z.string().optional(),
    liveUrl: z.string().optional(),
    coverImage: z.string().optional(),
    gallery: z.array(galleryItemSchema).default([]),
    architectureSteps: z.array(architectureStepSchema).default([]),
  }),
});

const datasets = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/datasets' }),
  schema: z.object({
    lang: langSchema,
    slugKey: z.string(),
    title: z.string(),
    summary: z.string(),
    type: z.enum(['dataset', 'model']),
    task: z.string(),
    size: z.string(),
    format: z.string(),
    license: z.string(),
    year: z.string(),
    featured: z.boolean(),
    order: z.number(),
    huggingfaceUrl: z.string().optional(),
    repoUrl: z.string().optional(),
    tags: z.array(z.string()),
    bibtex: z.string(),
    sampleColumns: z.array(z.string()),
    sampleRows: z.array(z.array(z.string())),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    lang: langSchema,
    slugKey: z.string(),
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string()),
    readingTime: z.string(),
    draft: z.boolean().default(false),
    coverImage: z.string().optional(),
  }),
});

export const collections = { projects, datasets, blog };
