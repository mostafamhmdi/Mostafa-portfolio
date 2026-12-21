import { useEffect, useState } from 'react';
import type { Lang } from '../../i18n/config';

interface HeroFocusWidgetProps {
  lang: Lang;
}

const DOMAINS = [
  { id: 'ml', en: 'ML & Deep Learning', fa: 'یادگیری ماشین و عمیق' },
  { id: 'nlp', en: 'NLP & LLMs', fa: 'پردازش زبان طبیعی و LLM' },
  { id: 'data', en: 'Data Science', fa: 'علوم و تحلیل داده' },
  { id: 'audio', en: 'Audio & Multimodal', fa: 'هوش مصنوعی صوتی' },
] as const;

const CYCLE_MS = 2800;

/**
 * Optional multi-domain focus card mounted on the outer end-edge of the Hero.
 * Self-contained and easy to remove from HeroSection.astro.
 */
export default function HeroFocusWidget({ lang }: HeroFocusWidgetProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduceMotion(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (paused || reduceMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((previous) => (previous + 1) % DOMAINS.length);
    }, CYCLE_MS);
    return () => window.clearInterval(timer);
  }, [paused, reduceMotion]);

  const eyebrow = lang === 'fa' ? 'تمرکز // هوش مصنوعی و یادگیری ماشین' : 'FOCUS // AI & ML';
  const label = lang === 'fa' ? 'حوزه‌های تمرکز' : 'Focus areas';

  return (
    <aside
      aria-label={label}
      data-hero-focus-widget
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
      className="hidden w-[265px] flex-col rounded-2xl border border-slate-200/90 bg-white/75 p-3.5 shadow-[0_22px_50px_-28px_rgba(15,23,42,0.3)] backdrop-blur-xl transition-colors duration-300 dark:border-white/10 dark:bg-[#0E131F]/70 dark:shadow-[0_28px_64px_-34px_rgba(0,0,0,0.85)] lg:flex"
    >
      <div className="flex items-center gap-2 px-1.5 pb-2.5">
        <span className="relative flex h-1.5 w-1.5 shrink-0" aria-hidden="true">
          {!reduceMotion && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-55" />
          )}
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.85)]" />
        </span>
        <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-text-secondary rtl:font-sans rtl:normal-case rtl:tracking-normal">
          {eyebrow}
        </span>
      </div>

      <div className="flex flex-col gap-1">
        {DOMAINS.map((domain, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={domain.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              onMouseEnter={() => setActiveIndex(index)}
              aria-pressed={isActive}
              className={[
                'group flex w-full items-center gap-2.5 rounded-lg border px-2 py-1.5 text-start transition-[background-color,border-color,color] duration-500 ease-out',
                isActive
                  ? 'border-accent-primary/25 bg-accent-primary/[0.09] text-text-primary dark:bg-accent-primary/[0.13]'
                  : 'border-transparent text-text-secondary hover:text-text-primary',
              ].join(' ')}
            >
              <span
                aria-hidden="true"
                className={[
                  'h-3.5 w-[2px] shrink-0 rounded-full transition-[background-color,opacity] duration-500',
                  isActive
                    ? 'bg-accent-primary opacity-100'
                    : 'bg-border-strong opacity-70 group-hover:opacity-100',
                ].join(' ')}
              />
              <span className="text-[12.5px] font-medium leading-snug tracking-[-0.005em] rtl:tracking-normal">
                {domain[lang]}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
