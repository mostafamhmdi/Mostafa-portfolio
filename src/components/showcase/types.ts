export type ProjectCategory = 'nlp' | 'audio' | 'vision' | 'data';

export interface ProjectMetric {
  label: string;
  value: string;
}

/** Plain serializable project card model passed from Astro pages to the filter island. */
export interface ProjectListItem {
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  category: ProjectCategory;
  year: string;
  featured: boolean;
  metrics: ProjectMetric[];
  stack: string[];
}

export interface GalleryItem {
  src: string;
  alt: string;
  caption?: string;
}
