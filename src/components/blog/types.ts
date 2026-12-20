export type BlogPostType = 'article' | 'dataset';
export type BlogResourceKind = 'dataset' | 'model';

/** Plain serializable card model passed from Astro pages to the filter island. */
export interface BlogListItem {
  slug: string;
  title: string;
  description: string;
  pubDate: string;
  dateLabel: string;
  readingTime: string;
  tags: string[];
  seoKeywords: string[];
  postType: BlogPostType;
  resourceKind?: BlogResourceKind;
  task?: string;
  size?: string;
  format?: string;
  license?: string;
}
