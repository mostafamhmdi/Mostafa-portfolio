import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from '../i18n/config';

export type BlogEntry = CollectionEntry<'blog'>;

/** True when a URL is empty or still carries an explicit TODO_USER_LINK placeholder. */
export function isPendingUrl(value: string | undefined | null): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  return trimmed.length === 0 || /TODO_/i.test(trimmed);
}

/** Return the first URL that is safe to render as a live link. */
export function firstUsableUrl(
  ...values: Array<string | undefined | null>
): string | null {
  for (const value of values) {
    if (!isPendingUrl(value)) return value!.trim();
  }
  return null;
}

/** Published posts for one language, newest first. */
export async function getPublishedPosts(lang: Lang): Promise<BlogEntry[]> {
  const entries = await getCollection(
    'blog',
    (entry) => entry.data.lang === lang && !entry.data.draft,
  );
  return [...entries].sort(
    (a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime(),
  );
}

/** Published posts across both languages, newest first. */
export async function getAllPublishedPosts(): Promise<BlogEntry[]> {
  const entries = await getCollection('blog', (entry) => !entry.data.draft);
  return [...entries].sort(
    (a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime(),
  );
}

/** Find the translation of a post by its shared slugKey. */
export async function getPostTranslation(
  slugKey: string,
  targetLang: Lang,
): Promise<BlogEntry | undefined> {
  const entries = await getCollection(
    'blog',
    (entry) =>
      entry.data.lang === targetLang &&
      entry.data.slugKey === slugKey &&
      !entry.data.draft,
  );
  return entries[0];
}

export function blogIndexPath(lang: Lang): string {
  return `/${lang}/blog/`;
}

export function blogPostPath(lang: Lang, slugKey: string): string {
  return `/${lang}/blog/${slugKey}/`;
}

export function formatBlogDate(date: Date, lang: Lang): string {
  try {
    return new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR-u-ca-persian' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function uniqueStrings(values: Iterable<string>): string[] {
  return [...new Set([...values].map((value) => value.trim()).filter(Boolean))];
}
