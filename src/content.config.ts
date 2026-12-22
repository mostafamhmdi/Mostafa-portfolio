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

const demoVideoSchema = z.object({
  src: z.string(),
  caption: z.string().optional(),
  poster: z.string().optional(),
});

const demoAudioSchema = z.object({
  src: z.string(),
  title: z.string().optional(),
  caption: z.string().optional(),
});

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isBlankValue = (value: unknown): boolean =>
  value === undefined ||
  value === null ||
  (typeof value === 'string' && value.trim() === '') ||
  (Array.isArray(value) && value.length === 0);

const isEmptyGroup = (value: Record<string, unknown>): boolean =>
  Object.keys(value).length === 0 || Object.values(value).every(isBlankValue);

/** Normalize CMS-empty optional object groups (null, undefined, {}, or blank-only fields) to undefined. */
function optionalObject<T extends z.ZodTypeAny>(schema: T) {
  return z.preprocess((value) => {
    if (value === null || value === undefined) return undefined;
    if (!isRecord(value)) return value;
    return isEmptyGroup(value) ? undefined : value;
  }, schema.optional());
}

/** Like optionalObject, but also drops media groups whose src is missing, null, or blank. */
function optionalMediaObject<T extends z.ZodTypeAny>(schema: T) {
  return z.preprocess((value) => {
    if (value === null || value === undefined) return undefined;
    if (!isRecord(value)) return value;
    if (isEmptyGroup(value)) return undefined;
    const src = value.src;
    if (src === undefined || src === null || (typeof src === 'string' && src.trim() === '')) {
      return undefined;
    }
    return value;
  }, schema.optional());
}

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
    demoVideo: optionalMediaObject(demoVideoSchema),
    demoAudio: optionalMediaObject(demoAudioSchema),
    gallery: z.array(galleryItemSchema).default([]),
    architectureSteps: z.array(architectureStepSchema).default([]),
  }),
});

const datasetSchema = z.object({
  resourceKind: z.enum(['dataset', 'model']).default('dataset'),
  task: z.string(),
  size: z.string(),
  format: z.string(),
  license: z.string(),
  downloadUrl: z.string().optional(),
  huggingfaceUrl: z.string().optional(),
  repoUrl: z.string().optional(),
  bibtex: z.string().optional(),
  sampleColumns: z.array(z.string()).default([]),
  sampleRows: z.array(z.array(z.string())).default([]),
});

const blogBaseSchema = z.object({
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
  demoVideo: optionalMediaObject(demoVideoSchema),
  demoAudio: optionalMediaObject(demoAudioSchema),
  postType: z.enum(['article', 'dataset']).default('article'),
  seoKeywords: z.array(z.string()).default([]),
  dataset: optionalObject(datasetSchema),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: blogBaseSchema.superRefine((data, ctx) => {
    if (data.postType === 'dataset' && !data.dataset) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['dataset'],
        message: "Dataset metadata is required when postType is 'dataset'.",
      });
    }
  }),
});

export const collections = { projects, blog };
