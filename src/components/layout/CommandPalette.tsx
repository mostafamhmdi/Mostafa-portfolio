import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { navigate } from 'astro:transitions/client';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Check,
  CornerDownLeft,
  Database,
  ExternalLink,
  FolderKanban,
  Globe,
  Layers,
  Mail,
  Moon,
  Newspaper,
  Search,
  Sun,
} from 'lucide-react';
import type { Direction, Lang } from '../../i18n/config';
import type { LangUi } from '../../i18n/ui';
import { GITHUB_PATH, LINKEDIN_PATH } from '../icons/brandPaths';
import { PALETTE_OPEN_EVENT, PALETTE_STATE_EVENT, type PaletteStateDetail } from './events';
import { toggleTheme } from './theme';
import type { PaletteGroup, PaletteIcon, PaletteItem } from './types';
import { trapTabKey, useBodyScrollLock } from './useDialog';

interface CommandPaletteProps {
  lang: Lang;
  dir: Direction;
  items: PaletteItem[];
  labels: LangUi['palette'];
  switchHref: string;
  email: string;
}

const GROUP_ORDER: PaletteGroup[] = ['sections', 'actions', 'projects', 'datasets', 'blog'];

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

function normalize(value: string): string {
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

function isSubsequence(needle: string, haystack: string): boolean {
  let index = 0;
  for (let i = 0; i < haystack.length && index < needle.length; i++) {
    if (haystack[i] === needle[index]) index++;
  }
  return index === needle.length;
}

function scoreItem(item: PaletteItem, tokens: string[], groupLabel: string): number | null {
  const title = normalize(item.title);
  const haystack = normalize(
    [item.title, item.subtitle ?? '', item.meta ?? '', item.keywords ?? '', groupLabel, item.action ?? ''].join(' '),
  );
  let score = 0;
  for (const token of tokens) {
    const inTitle = title.includes(token);
    if (haystack.includes(token)) {
      score += 10;
      if (inTitle) score += 8;
      if (title.startsWith(token)) score += 4;
    } else if (token.length >= 2 && isSubsequence(token, title)) {
      // Fuzzy subsequence matching stays anchored to titles so short tokens do not match everything.
      score += 2;
    } else {
      return null;
    }
  }
  return score;
}

function renderIcon(icon: PaletteIcon | undefined): ReactNode {
  switch (icon) {
    case 'project':
      return <FolderKanban className="h-4 w-4" aria-hidden="true" />;
    case 'dataset':
      return <Database className="h-4 w-4" aria-hidden="true" />;
    case 'model':
      return <Layers className="h-4 w-4" aria-hidden="true" />;
    case 'blog':
      return <Newspaper className="h-4 w-4" aria-hidden="true" />;
    case 'theme':
      return (
        <>
          <Moon className="h-4 w-4 dark:hidden" aria-hidden="true" />
          <Sun className="hidden h-4 w-4 dark:block" aria-hidden="true" />
        </>
      );
    case 'language':
      return <Globe className="h-4 w-4" aria-hidden="true" />;
    case 'email':
      return <Mail className="h-4 w-4" aria-hidden="true" />;
    case 'github':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
          <path d={GITHUB_PATH} />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
          <path d={LINKEDIN_PATH} />
        </svg>
      );
    case 'huggingface':
      return (
        <span dir="ltr" className="font-mono text-[10px] font-bold leading-none" aria-hidden="true">
          HF
        </span>
      );
    case 'section':
    default:
      return <Layers className="h-4 w-4" aria-hidden="true" />;
  }
}

export default function CommandPalette({
  lang,
  dir,
  items,
  labels,
  switchHref,
  email,
}: CommandPaletteProps) {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<'copied' | 'failed' | null>(null);

  const anchorRef = useRef<HTMLSpanElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const copiedTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const reduceMotion = useReducedMotion();

  useBodyScrollLock(open);

  useEffect(() => {
    setMounted(true);
    const onKeyDown = (event: KeyboardEvent) => {
      // Ignore detached instances left behind by Astro view transitions.
      if (!anchorRef.current?.isConnected) return;
      if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((previous) => !previous);
      }
    };
    const onOpenRequest = () => {
      if (!anchorRef.current?.isConnected) return;
      setOpen(true);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener(PALETTE_OPEN_EVENT, onOpenRequest);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener(PALETTE_OPEN_EVENT, onOpenRequest);
    };
  }, []);

  useEffect(
    () => () => {
      if (copiedTimerRef.current) window.clearTimeout(copiedTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    },
    [],
  );

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent<PaletteStateDetail>(PALETTE_STATE_EVENT, { detail: { open } }),
    );
    if (open) {
      const active = document.activeElement;
      restoreFocusRef.current = active instanceof HTMLElement ? active : null;
      setQuery('');
      setActiveIndex(0);
      setCopied(false);
      setToast(null);
      const raf = window.requestAnimationFrame(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      });
      return () => window.cancelAnimationFrame(raf);
    }
    const target = restoreFocusRef.current;
    restoreFocusRef.current = null;
    if (target && target.isConnected) {
      const raf = window.requestAnimationFrame(() => target.focus({ preventScroll: true }));
      return () => window.cancelAnimationFrame(raf);
    }
    return undefined;
  }, [open]);

  const filteredGroups = useMemo(() => {
    const tokens = normalize(query).split(' ').filter(Boolean);
    return GROUP_ORDER.map((group) => {
      const groupLabel = labels.groups[group];
      const matches = items
        .map((item, index) => ({ item, index }))
        .filter(({ item }) => item.group === group)
        .map(({ item, index }) => {
          if (tokens.length === 0) return { item, index, score: 0 };
          const score = scoreItem(item, tokens, groupLabel);
          return score === null ? null : { item, index, score };
        })
        .filter((entry): entry is { item: PaletteItem; index: number; score: number } => entry !== null)
        .sort((a, b) => (b.score !== a.score ? b.score - a.score : a.index - b.index))
        .map((entry) => entry.item);
      return { group, label: groupLabel, items: matches };
    }).filter((group) => group.items.length > 0);
  }, [items, labels, query]);

  const results = useMemo(() => filteredGroups.flatMap((group) => group.items), [filteredGroups]);
  const safeActive = results.length === 0 ? -1 : Math.min(activeIndex, results.length - 1);

  useEffect(() => {
    setActiveIndex((previous) => (results.length === 0 ? 0 : Math.min(previous, results.length - 1)));
  }, [results.length]);

  useEffect(() => {
    if (!open || safeActive < 0) return;
    const item = results[safeActive];
    if (!item) return;
    document.getElementById(`palette-option-${item.id}`)?.scrollIntoView({ block: 'nearest' });
  }, [open, results, safeActive]);

  const showToast = useCallback((kind: 'copied' | 'failed') => {
    setToast(kind);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), kind === 'copied' ? 2200 : 2600);
  }, []);

  const copyEmail = useCallback(async () => {
    let succeeded = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
        succeeded = true;
      }
    } catch {
      succeeded = false;
    }
    if (!succeeded) {
      try {
        const area = document.createElement('textarea');
        area.value = email;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.top = '-1000px';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        const legacyDoc = document as unknown as { execCommand?: (commandId: string) => boolean };
        succeeded = legacyDoc.execCommand ? legacyDoc.execCommand.call(document, 'copy') : false;
        document.body.removeChild(area);
      } catch {
        succeeded = false;
      }
    }
    if (succeeded) {
      setCopied(true);
      showToast('copied');
      if (copiedTimerRef.current) window.clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = window.setTimeout(() => setCopied(false), 2200);
    } else {
      showToast('failed');
    }
  }, [email, showToast]);

  const executeItem = useCallback(
    (item: PaletteItem) => {
      if (item.action === 'toggle-theme') {
        toggleTheme();
        return;
      }
      if (item.action === 'copy-email') {
        void copyEmail();
        return;
      }
      if (item.action === 'switch-language') {
        try {
          localStorage.setItem('lang', lang === 'en' ? 'fa' : 'en');
        } catch {
          // Storage unavailable; navigation still switches the language.
        }
        setOpen(false);
        void navigate(switchHref);
        return;
      }
      if (item.action === 'external' && item.href) {
        setOpen(false);
        window.open(item.href, '_blank', 'noopener,noreferrer');
        return;
      }
      if (!item.href) return;
      setOpen(false);
      if (item.href.startsWith('#')) {
        const hash = item.href;
        window.setTimeout(() => {
          const target = document.getElementById(hash.slice(1));
          if (target) {
            const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
            history.replaceState(null, '', hash);
          } else {
            window.location.hash = hash;
          }
        }, 40);
      } else {
        void navigate(item.href);
      }
    },
    [copyEmail, lang, switchHref],
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (!anchorRef.current?.isConnected) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key === 'Tab') {
        trapTabKey(event, panelRef.current);
        return;
      }
      if (results.length === 0) return;
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActiveIndex((previous) => (Math.min(previous, results.length - 1) + 1) % results.length);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveIndex(
          (previous) => (Math.min(previous, results.length - 1) - 1 + results.length) % results.length,
        );
      } else if (event.key === 'Home') {
        event.preventDefault();
        setActiveIndex(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        setActiveIndex(results.length - 1);
      } else if (event.key === 'Enter' && !event.isComposing) {
        const current = results[Math.min(activeIndex, results.length - 1)];
        if (current) {
          event.preventDefault();
          executeItem(current);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, results, activeIndex, executeItem]);

  let cursor = 0;
  const renderedGroups = filteredGroups.map((group) => {
    const start = cursor;
    cursor += group.items.length;
    return { ...group, start };
  });

  const kbdClass =
    'inline-flex h-5 min-w-5 items-center justify-center rounded border border-border-subtle bg-bg-primary/50 px-1.5 font-mono text-[10px] leading-none text-text-secondary';

  return (
    <>
      <span ref={anchorRef} className="sr-only" role="status" aria-live="polite">
        {toast === 'copied' ? labels.copiedToast : toast === 'failed' ? labels.copyFailed : ''}
      </span>

      {mounted &&
        createPortal(
          <>
            <AnimatePresence>
              {open && (
                <motion.div
                  key="palette-root"
                  className="fixed inset-0 z-[100] flex items-start justify-center px-3 pt-[11vh] sm:px-6 sm:pt-[13vh]"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.16 }}
                >
                  <div
                    role="presentation"
                    onClick={() => setOpen(false)}
                    className="absolute inset-0 bg-slate-950/45 backdrop-blur-[5px] dark:bg-black/70"
                  />
                  <motion.div
                    ref={panelRef}
                    role="dialog"
                    aria-modal="true"
                    aria-label={labels.title}
                    dir={dir}
                    lang={lang}
                    initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.985 }}
                    transition={{ duration: reduceMotion ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="relative flex w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-border-strong bg-bg-surface/95 text-text-primary shadow-[0_36px_90px_-24px_rgba(2,6,23,0.8)] backdrop-blur-xl"
                  >
                    <div className="relative flex items-center border-b border-border-subtle">
                      <Search
                        className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
                        aria-hidden="true"
                      />
                      <input
                        ref={inputRef}
                        type="text"
                        value={query}
                        onChange={(event) => {
                          setQuery(event.target.value);
                          setActiveIndex(0);
                        }}
                        role="combobox"
                        aria-expanded="true"
                        aria-controls="command-palette-listbox"
                        aria-autocomplete="list"
                        aria-activedescendant={
                          safeActive >= 0 && results[safeActive]
                            ? `palette-option-${results[safeActive].id}`
                            : undefined
                        }
                        aria-label={labels.placeholder}
                        placeholder={labels.placeholder}
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="off"
                        spellCheck={false}
                        enterKeyHint="go"
                        className="w-full bg-transparent py-4 ps-11 pe-14 text-[15px] text-text-primary placeholder:text-text-secondary/60 focus:outline-none sm:text-base"
                      />
                      <kbd
                        dir="ltr"
                        className="pointer-events-none absolute end-3.5 top-1/2 inline-flex h-5 -translate-y-1/2 items-center rounded border border-border-subtle bg-bg-primary/50 px-1.5 font-mono text-[10px] leading-none text-text-secondary"
                      >
                        Esc
                      </kbd>
                    </div>

                    <div
                      id="command-palette-listbox"
                      role="listbox"
                      aria-label={labels.results}
                      className="palette-scroll max-h-[min(58vh,26rem)] overflow-y-auto overscroll-contain p-2"
                    >
                      {results.length === 0 ? (
                        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                          <span className="grid h-11 w-11 place-items-center rounded-xl border border-border-subtle bg-bg-primary/40 text-text-secondary">
                            <Search className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <p className="mt-4 text-sm font-medium text-text-primary">
                            {labels.noResults}{' '}
                            <span className="text-accent-primary">
                              “
                              <span dir="auto">{query.trim()}</span>”
                            </span>
                          </p>
                          <p className="mt-1.5 max-w-[34ch] text-xs leading-relaxed text-text-secondary">
                            {labels.noResultsHint}
                          </p>
                        </div>
                      ) : (
                        renderedGroups.map((group) => (
                          <div
                            key={group.group}
                            role="group"
                            aria-labelledby={`palette-group-${group.group}`}
                            className="mb-1 last:mb-0"
                          >
                            <div
                              id={`palette-group-${group.group}`}
                              className="px-3 pb-1.5 pt-2.5 text-[11px] font-medium text-text-secondary/80"
                            >
                              {group.label}
                            </div>
                            {group.items.map((item, itemIndex) => {
                              const index = group.start + itemIndex;
                              const isActive = index === safeActive;
                              const isCopiedItem = item.action === 'copy-email' && copied;
                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  id={`palette-option-${item.id}`}
                                  role="option"
                                  aria-selected={isActive}
                                  tabIndex={-1}
                                  onClick={() => executeItem(item)}
                                  onMouseEnter={() => setActiveIndex(index)}
                                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start transition-colors ${
                                    isActive
                                      ? 'bg-accent-primary/10 ring-1 ring-inset ring-accent-primary/25'
                                      : 'hover:bg-text-primary/[0.04]'
                                  }`}
                                >
                                  <span
                                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border transition-colors ${
                                      isActive
                                        ? 'border-accent-primary/35 bg-accent-primary/10 text-accent-primary'
                                        : 'border-border-subtle bg-bg-primary/40 text-text-secondary'
                                    }`}
                                  >
                                    {renderIcon(item.icon)}
                                  </span>
                                  <span className="min-w-0 flex-1">
                                    <span className="block truncate text-sm font-medium text-text-primary">
                                      {isCopiedItem ? labels.copied : item.title}
                                    </span>
                                    {item.subtitle && (
                                      <span className="mt-0.5 block truncate text-xs text-text-secondary">
                                        {item.subtitle}
                                      </span>
                                    )}
                                  </span>
                                  <span className="flex shrink-0 items-center gap-2">
                                    {item.meta && (
                                      <span className="hidden rounded-md border border-border-subtle bg-bg-primary/40 px-1.5 py-0.5 text-[10px] font-medium text-text-secondary sm:inline-block">
                                        {item.meta}
                                      </span>
                                    )}
                                    {isCopiedItem ? (
                                      <span className="inline-flex items-center gap-1 rounded-md bg-accent-primary/15 px-1.5 py-0.5 text-[10px] font-medium text-accent-primary">
                                        <Check className="h-3 w-3" aria-hidden="true" />
                                        {labels.copied}
                                      </span>
                                    ) : isActive ? (
                                      item.action === 'external' ? (
                                        <ExternalLink className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
                                      ) : (
                                        <CornerDownLeft className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
                                      )
                                    ) : null}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        ))
                      )}
                    </div>

                    <div className="hidden items-center gap-4 border-t border-border-subtle px-4 py-2.5 text-[11px] text-text-secondary sm:flex">
                      <span className="inline-flex items-center gap-1.5">
                        <kbd dir="ltr" className={kbdClass}>
                          ↑
                        </kbd>
                        <kbd dir="ltr" className={kbdClass}>
                          ↓
                        </kbd>
                        <span>{labels.hints.navigate}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <kbd dir="ltr" className={kbdClass}>
                          ↵
                        </kbd>
                        <span>{labels.hints.select}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <kbd dir="ltr" className={kbdClass}>
                          Esc
                        </kbd>
                        <span>{labels.hints.close}</span>
                      </span>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {toast && (
                <motion.div
                  key="palette-toast"
                  aria-hidden="true"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: reduceMotion ? 0 : 0.18 }}
                  className="pointer-events-none fixed inset-x-0 bottom-6 z-[110] flex justify-center px-4"
                >
                  <span className="inline-flex items-center gap-2 rounded-full border border-border-strong bg-bg-elevated/95 px-4 py-2 text-sm font-medium text-text-primary shadow-[0_18px_45px_-18px_rgba(2,6,23,0.75)] backdrop-blur-md">
                    {toast === 'copied' ? (
                      <Check className="h-4 w-4 text-accent-primary" aria-hidden="true" />
                    ) : (
                      <Mail className="h-4 w-4 text-accent-metric" aria-hidden="true" />
                    )}
                    <span>{toast === 'copied' ? labels.copiedToast : labels.copyFailed}</span>
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </>,
          document.body,
        )}
    </>
  );
}
