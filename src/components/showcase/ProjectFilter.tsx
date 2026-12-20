import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Layers } from 'lucide-react';
import type { Lang } from '../../i18n/config';
import { ui } from '../../i18n/ui';
import type { ProjectCategory, ProjectListItem } from './types';

interface ProjectFilterProps {
  lang: Lang;
  projects: ProjectListItem[];
}

type CategoryFilter = 'all' | ProjectCategory;

const CATEGORIES: CategoryFilter[] = ['all', 'nlp', 'audio', 'vision', 'data'];

export default function ProjectFilter({ lang, projects }: ProjectFilterProps) {
  const copy = ui[lang].projects.archive;

  const [category, setCategory] = useState<CategoryFilter>('all');
  const [urlReady, setUrlReady] = useState(false);

  const counts = useMemo(() => {
    const base: Record<CategoryFilter, number> = {
      all: projects.length,
      nlp: 0,
      audio: 0,
      vision: 0,
      data: 0,
    };
    for (const project of projects) base[project.category] += 1;
    return base;
  }, [projects]);

  // Initialize from ?category=... and keep browser history in sync.
  useEffect(() => {
    const applyUrlState = () => {
      const params = new URLSearchParams(window.location.search);
      const value = params.get('category');
      setCategory(
        value && CATEGORIES.includes(value as CategoryFilter)
          ? (value as CategoryFilter)
          : 'all',
      );
    };
    applyUrlState();
    setUrlReady(true);
    const onPopState = () => applyUrlState();
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (!urlReady) return;
    const url = new URL(window.location.href);
    if (category === 'all') url.searchParams.delete('category');
    else url.searchParams.set('category', category);
    const next = `${url.pathname}${url.search}${url.hash}`;
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (next !== current) {
      window.history.replaceState(window.history.state, '', next);
    }
  }, [category, urlReady]);

  const filtered = useMemo(
    () => projects.filter((project) => category === 'all' || project.category === category),
    [projects, category],
  );

  const labelFor = (value: CategoryFilter) => copy.categories[value];

  return (
    <div data-project-filter>
      <div className="rounded-2xl border border-border-subtle bg-bg-surface/70 p-4 shadow-[0_24px_65px_-48px_rgba(2,6,23,0.65)] backdrop-blur-sm sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="group"
            aria-label={copy.filterLabel}
            className="flex w-fit max-w-full flex-wrap items-center gap-1 rounded-xl border border-border-subtle bg-bg-primary/55 p-1"
          >
            {CATEGORIES.map((value) => {
              const active = category === value;
              return (
                <button
                  key={value}
                  type="button"
                  data-filter-category={value}
                  aria-pressed={active}
                  onClick={() => setCategory(value)}
                  className={`inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-[12.5px] font-semibold transition-[background-color,border-color,color] duration-200 ${
                    active
                      ? 'border-accent-primary/30 bg-accent-primary/10 text-accent-primary'
                      : 'border-transparent text-text-secondary hover:bg-bg-elevated/60 hover:text-text-primary'
                  }`}
                >
                  <span>{labelFor(value)}</span>
                  <span dir="ltr" className="font-mono text-[10px] opacity-70">
                    {counts[value]}
                  </span>
                </button>
              );
            })}
          </div>

          <p
            role="status"
            aria-live="polite"
            data-project-count
            className="shrink-0 font-mono text-[11px] text-text-secondary"
          >
            <span className="font-semibold text-accent-primary">{filtered.length}</span>
            <span className="mx-1.5 text-text-secondary/40">/</span>
            <span>{projects.length}</span>
            <span className="ms-1.5 font-sans rtl:tracking-normal">{copy.resultNoun}</span>
          </p>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div
          className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5"
          data-project-grid
        >
          {filtered.map((project) => (
            <article
              key={project.slug}
              data-project-card
              data-project-slug={project.slug}
              data-project-category={project.category}
              className="group relative flex"
            >
              <a
                href={`/${lang}/projects/${project.slug}/`}
                aria-label={`${project.title} — ${copy.viewCaseStudy}`}
                className="relative flex w-full flex-col overflow-hidden rounded-2xl border border-border-subtle bg-bg-surface p-5 transition-[transform,border-color,background-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-accent-primary/40 hover:bg-bg-elevated/30 hover:shadow-[0_28px_65px_-38px_rgba(2,6,23,0.72)] sm:p-6"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent-primary/60 to-transparent"
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-primary/30 bg-accent-primary/10 px-2.5 py-1 text-[10.5px] font-semibold text-accent-primary">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-accent-primary"
                    />
                    {copy.categories[project.category]}
                  </span>
                  <div className="flex items-center gap-2 text-[11.5px] text-text-secondary">
                    {project.featured && (
                      <span className="h-1 w-1 rounded-full bg-accent-metric" aria-hidden="true" />
                    )}
                    <span dir="ltr" className="font-mono">
                      {project.year}
                    </span>
                  </div>
                </div>

                <h2 className="mt-4 text-[19px] font-semibold leading-[1.35] tracking-[-0.025em] text-text-primary transition-colors duration-200 group-hover:text-accent-primary rtl:leading-[1.55] rtl:tracking-normal sm:text-[21px]">
                  {project.title}
                </h2>

                <p className="mt-2.5 line-clamp-3 text-[13px] leading-[1.75] text-text-secondary">
                  {project.tagline}
                </p>

                {project.metrics.length > 0 && (
                  <dl className="mt-5 divide-y divide-border-subtle overflow-hidden rounded-xl border border-border-subtle bg-bg-primary/35 px-3">
                    {project.metrics.map((metric) => (
                      <div
                        key={metric.label}
                        className="flex items-baseline justify-between gap-3 py-2"
                      >
                        <dt className="min-w-0 text-[10.5px] leading-snug text-text-secondary">
                          {metric.label}
                        </dt>
                        <dd
                          dir="auto"
                          className="shrink-0 text-end font-mono text-[11.5px] font-semibold leading-snug text-accent-metric"
                        >
                          {metric.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}

                <div className="mt-auto flex items-end justify-between gap-4 pt-5">
                  <div className="flex min-w-0 flex-wrap gap-1.5">
                    {project.stack.slice(0, 4).map((tool) => (
                      <span
                        key={tool}
                        className="rounded-md border border-border-subtle bg-bg-primary/45 px-2 py-0.5 text-[10.5px] font-medium text-text-secondary"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-[12px] font-semibold text-text-primary transition-colors group-hover:text-accent-primary">
                    {copy.viewCaseStudy}
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </a>
            </article>
          ))}
        </div>
      ) : (
        <div
          data-project-empty
          className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-bg-surface/50 px-6 py-16 text-center"
        >
          <span className="grid h-12 w-12 place-items-center rounded-2xl border border-border-subtle bg-bg-primary/50 text-text-secondary">
            <Layers className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-lg font-semibold tracking-[-0.01em] text-text-primary rtl:tracking-normal">
            {copy.emptyTitle}
          </h2>
          <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-text-secondary">
            {copy.emptyBody}
          </p>
          <button
            type="button"
            onClick={() => setCategory('all')}
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl border border-border-strong bg-bg-elevated/60 px-4 text-[12.5px] font-semibold text-text-primary transition-colors hover:border-accent-primary/45 hover:text-accent-primary"
          >
            {copy.clearFilters}
          </button>
        </div>
      )}
    </div>
  );
}
