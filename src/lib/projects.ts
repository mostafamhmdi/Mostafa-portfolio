import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from '../i18n/config';

export type ProjectEntry = CollectionEntry<'projects'>;

/** All projects for one language, ordered by the explicit showcase order. */
export async function getProjects(lang: Lang): Promise<ProjectEntry[]> {
  const entries = await getCollection('projects', (entry) => entry.data.lang === lang);
  return [...entries].sort((a, b) => a.data.order - b.data.order);
}

/** Featured projects first, falling back to the top ordered projects. */
export async function getFeaturedProjects(lang: Lang, limit = 4): Promise<ProjectEntry[]> {
  const projects = await getProjects(lang);
  const featured = projects.filter((entry) => entry.data.featured);
  return (featured.length > 0 ? featured : projects).slice(0, limit);
}

/** Find the matching translation for a project by its shared slugKey. */
export async function getProjectTranslation(
  slugKey: string,
  targetLang: Lang,
): Promise<ProjectEntry | undefined> {
  const entries = await getCollection(
    'projects',
    (entry) => entry.data.lang === targetLang && entry.data.slugKey === slugKey,
  );
  return entries[0];
}

export function projectsIndexPath(lang: Lang): string {
  return `/${lang}/projects/`;
}

export function projectPath(lang: Lang, slugKey: string): string {
  return `/${lang}/projects/${slugKey}/`;
}
