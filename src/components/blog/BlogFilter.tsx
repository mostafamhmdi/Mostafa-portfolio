import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Database, FileText, Layers, Search, X } from 'lucide-react';
import type { Lang } from '../../i18n/config';
import { ui } from '../../i18n/ui';
import type { BlogListItem } from './types';

interface BlogFilterProps {
  lang: Lang;
  posts: BlogListItem[];
}

type TypeFilter = 'all' | 'article' | 'dataset';

const DIGIT_MAP: Record<string, string> = {
  '۰': '0',
  '۱': '1',
  '۲': '2',
  '۳': '3',
  '۴': '4',
  '۵': '5',
  '۶': '6',
  '۷': '7',
  '۸': '8',
  '۹': '9',
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
};

function normalizeSearch(value: string): string {
  return value
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/\u200c/g, ' ')
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[۰-۹٠-٩]/g, (digit) => DIGIT_MAP[digit] ?? digit)
    .replace(/\s+/g, ' ')
    .trim();
}

export default function BlogFilter({ lang, posts }: BlogFilterProps) {
  const copy = ui[lang].blog.archive;
  const postCopy = ui[lang].blog.post;

  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [query, setQuery] = useState('');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [urlReady, setUrlReady] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const allTags = useMemo(
    () => Array.from(new Set(posts.flatMap((post) => post.tags))),
    [posts],
  );

  const counts = useMemo(
    () => ({
      all: posts.length,
      article: posts.filter((post) => post.postType === 'article').length,
      dataset: posts.filter((post) => post.postType === 'dataset').length,
    }),
    [posts],
  );

  // Initialize from ?type=dataset|article, ?tag=..., and ?q=... on mount and on browser history moves.
  useEffect(() => {
    const applyUrlState = () => {
      const params = new URLSearchParams(window.location.search);
      const type = params.get('type');
      setTypeFilter(type === 'article' || type === 'dataset' ? type : 'all');
      const tag = params.get('tag');
      setActiveTag(tag && allTags.includes(tag) ? tag : null);
      setQuery(params.get('q') ?? '');
    };
    applyUrlState();
    setUrlReady(true);
    const onPopState = () => applyUrlState();
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [allTags]);

  // Keep filters deep-linkable without reloading the page.
  useEffect(() => {
    if (!urlReady) return;
    const url = new URL(window.location.href);
    if (typeFilter === 'all') url.searchParams.delete('type');
    else url.searchParams.set('type', typeFilter);
    if (activeTag) url.searchParams.set('tag', activeTag);
    else url.searchParams.delete('tag');
    const trimmedQuery = query.trim();
    if (trimmedQuery) url.searchParams.set('q', trimmedQuery);
    else url.searchParams.delete('q');
    const next = `${url.pathname}${url.search}${url.hash}`;
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (next !== current) {
      window.history.replaceState(window.history.state, '', next);
    }
  }, [typeFilter, activeTag, query, urlReady]);

  const filtered = useMemo(() => {
    const tokens = normalizeSearch(query).split(' ').filter(Boolean);
    return posts.filter((post) => {
      if (typeFilter === 'article' && post.postType !== 'article') return false;
      if (typeFilter === 'dataset' && post.postType !== 'dataset') return false;
      if (activeTag && !post.tags.includes(activeTag)) return false;
      if (tokens.length === 0) return true;
      const haystack = normalizeSearch(
        [
          post.title,
          post.description,
          post.tags.join(' '),
          post.seoKeywords.join(' '),
          post.task ?? '',
          post.size ?? '',
          post.format ?? '',
          post.license ?? '',
        ].join(' '),
      );
      return tokens.every((token) => haystack.includes(token));
    });
  }, [posts, typeFilter, activeTag, query]);

  const clearFilters = () => {
    setTypeFilter('all');
    setActiveTag(null);
    setQuery('');
  };

  const typeTabs: { id: TypeFilter; label: string; count: number }[] = [
    { id: 'all', label: copy.types.all, count: counts.all },
    { id: 'article', label: copy.types.article, count: counts.article },
    { id: 'dataset', label: copy.types.dataset, count: counts.dataset },
  ];

  return (
    <div data-blog-filter>
      <div className="rounded-2xl border border-border-subtle bg-bg-surface/70 p-4 shadow-[0_24px_65px_-48px_rgba(2,6,23,0.65)] backdrop-blur-sm sm:p-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div
            role="group"
            aria-label={copy.typeLabel}
            className="flex w-fit max-w-full flex-wrap items-center gap-1 rounded-xl border border-border-subtle bg-bg-primary/55 p-1"
          >
            {typeTabs.map((tab) => {
              const active = typeFilter === tab.id;
              const tone =
                tab.id === 'dataset'
                  ? 'border-accent-metric/35 bg-accent-metric/10 text-accent-metric'
                  : 'border-accent-primary/30 bg-accent-primary/10 text-accent-primary';
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-filter-type={tab.id}
                  aria-pressed={active}
                  onClick={() => setTypeFilter(tab.id)}
                  className={`inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-[12.5px] font-semibold transition-[background-color,border-color,color] duration-200 ${
                    active
                      ? tone
                      : 'border-transparent text-text-secondary hover:bg-bg-elevated/60 hover:text-text-primary'
                  }`}
                >
                  {tab.id === 'dataset' ? (
                    <Database className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : tab.id === 'article' ? (
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{tab.label}</span>
                  <span dir="ltr" className="font-mono text-[10px] opacity-70">
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full xl:max-w-sm">
            <Search
              className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
              aria-hidden="true"
            />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              data-blog-search
              aria-label={copy.searchLabel}
              placeholder={copy.searchPlaceholder}
              autoComplete="off"
              spellCheck={false}
              className="h-11 w-full rounded-xl border border-border-subtle bg-bg-primary/55 ps-10 pe-10 text-[13.5px] text-text-primary placeholder:text-text-secondary/60 transition-colors focus:border-accent-primary/50 focus:bg-bg-primary/80 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  searchRef.current?.focus();
                }}
                aria-label={copy.clearFilters}
                className="absolute end-2.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-lg text-text-secondary transition-colors hover:bg-bg-elevated hover:text-text-primary"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-4 border-t border-border-subtle pt-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label={copy.tagsLabel}>
            <button
              type="button"
              data-filter-tag="all"
              aria-pressed={activeTag === null}
              onClick={() => setActiveTag(null)}
              className={`rounded-full border px-3 py-1.5 text-[11.5px] font-medium transition-colors duration-200 ${
                activeTag === null
                  ? 'border-text-primary/25 bg-text-primary/10 text-text-primary'
                  : 'border-border-subtle bg-bg-primary/35 text-text-secondary hover:border-border-strong hover:text-text-primary'
              }`}
            >
              {copy.allTags}
            </button>
            {allTags.map((tag) => {
              const active = activeTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  data-filter-tag={tag}
                  aria-pressed={active}
                  onClick={() => setActiveTag(active ? null : tag)}
                  className={`rounded-full border px-3 py-1.5 text-[11.5px] font-medium transition-colors duration-200 ${
                    active
                      ? 'border-accent-primary/40 bg-accent-primary/10 text-accent-primary'
                      : 'border-border-subtle bg-bg-primary/35 text-text-secondary hover:border-border-strong hover:text-text-primary'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>

          <p
            role="status"
            aria-live="polite"
            data-blog-count
            className="shrink-0 font-mono text-[11px] text-text-secondary lg:pt-1.5"
          >
            <span className="font-semibold text-accent-primary">{filtered.length}</span>
            <span className="mx-1.5 text-text-secondary/40">/</span>
            <span>{posts.length}</span>
            <span className="ms-1.5 font-sans rtl:tracking-normal">{copy.resultNoun}</span>
          </p>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:gap-5" data-blog-grid>
          {filtered.map((post) => {
            const isDataset = post.postType === 'dataset';
            const kind = post.resourceKind ?? 'dataset';
            const badgeLabel = isDataset
              ? kind === 'model'
                ? copy.typeModel
                : copy.typeDataset
              : copy.typeArticle;
            const ctaLabel = isDataset
              ? kind === 'model'
                ? copy.viewModel
                : copy.viewDataset
              : copy.readArticle;
            const specs =
              isDataset && post.size && post.format && post.license
                ? [
                    { label: postCopy.dataset.specs.size, value: post.size },
                    { label: postCopy.dataset.specs.format, value: post.format },
                    { label: postCopy.dataset.specs.license, value: post.license },
                  ]
                : [];

            return (
              <article
                key={post.slug}
                data-blog-card
                data-post-type={post.postType}
                data-post-slug={post.slug}
                className="group relative flex"
              >
                <a
                  href={`/${lang}/blog/${post.slug}/`}
                  aria-label={`${post.title} — ${ctaLabel}`}
                  className={`relative flex w-full flex-col overflow-hidden rounded-2xl border bg-bg-surface p-5 transition-[transform,border-color,background-color,box-shadow] duration-300 hover:-translate-y-1 hover:bg-bg-elevated/30 hover:shadow-[0_28px_65px_-38px_rgba(2,6,23,0.72)] sm:p-6 ${
                    isDataset
                      ? 'border-accent-metric/20 hover:border-accent-metric/45'
                      : 'border-border-subtle hover:border-accent-primary/40'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 top-0 h-px ${
                      isDataset
                        ? 'bg-gradient-to-r from-transparent via-accent-metric/80 to-transparent'
                        : 'bg-gradient-to-r from-transparent via-accent-primary/60 to-transparent'
                    }`}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-semibold ${
                        isDataset
                          ? 'border-accent-metric/35 bg-accent-metric/10 text-accent-metric'
                          : 'border-accent-primary/30 bg-accent-primary/10 text-accent-primary'
                      }`}
                    >
                      {isDataset ? (
                        kind === 'model' ? (
                          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Database className="h-3.5 w-3.5" aria-hidden="true" />
                        )
                      ) : (
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{badgeLabel}</span>
                      {isDataset && post.task && (
                        <>
                          <span aria-hidden="true" className="h-3 w-px bg-accent-metric/30" />
                          <span className="max-w-[15rem] truncate font-medium opacity-90">{post.task}</span>
                        </>
                      )}
                    </span>

                    <div className="flex items-center gap-2.5 text-[11.5px] text-text-secondary">
                      <time dateTime={post.pubDate}>{post.dateLabel}</time>
                      <span aria-hidden="true" className="h-1 w-1 rounded-full bg-text-secondary/40" />
                      <span>{post.readingTime}</span>
                    </div>
                  </div>

                  <h2 className="mt-5 text-[20px] font-semibold leading-[1.35] tracking-[-0.025em] text-text-primary transition-colors duration-200 group-hover:text-accent-primary rtl:leading-[1.55] rtl:tracking-normal sm:text-[23px]">
                    {post.title}
                  </h2>

                  <p className="mt-3 line-clamp-3 text-[13.5px] leading-[1.75] text-text-secondary">
                    {post.description}
                  </p>

                  {specs.length > 0 && (
                    <dl className="mt-5 grid gap-px overflow-hidden rounded-xl border border-accent-metric/20 bg-accent-metric/15 text-[11px] sm:grid-cols-3">
                      {specs.map((spec) => (
                        <div key={spec.label} className="min-w-0 bg-bg-surface/95 px-3 py-2.5">
                          <dt className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-accent-metric/80 rtl:tracking-normal">
                            {spec.label}
                          </dt>
                          <dd className="mt-1 line-clamp-2 font-medium leading-snug text-text-primary">
                            {spec.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  <div className="mt-auto flex items-end justify-between gap-4 pt-6">
                    <div className="flex min-w-0 flex-wrap gap-1.5">
                      {post.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-border-subtle bg-bg-primary/45 px-2 py-0.5 text-[10.5px] font-medium text-text-secondary"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 text-[12px] font-semibold text-text-primary transition-colors group-hover:text-accent-primary">
                      {ctaLabel}
                      <ArrowUpRight
                        className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </a>
              </article>
            );
          })}
        </div>
      ) : (
        <div
          data-blog-empty
          className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-bg-surface/50 px-6 py-16 text-center"
        >
          <span className="grid h-12 w-12 place-items-center rounded-2xl border border-border-subtle bg-bg-primary/50 text-text-secondary">
            <Search className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-lg font-semibold tracking-[-0.01em] text-text-primary rtl:tracking-normal">
            {copy.emptyTitle}
          </h2>
          <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-text-secondary">
            {copy.emptyBody}
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl border border-border-strong bg-bg-elevated/60 px-4 text-[12.5px] font-semibold text-text-primary transition-colors hover:border-accent-primary/45 hover:text-accent-primary"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.clearFilters}
          </button>
        </div>
      )}
    </div>
  );
}
