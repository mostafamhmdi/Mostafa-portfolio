import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { Lang } from '../../i18n/config';
import { ui } from '../../i18n/ui';
import type { GalleryItem } from './types';

interface MediaGalleryProps {
  lang: Lang;
  items: GalleryItem[];
}

export default function MediaGallery({ lang, items }: MediaGalleryProps) {
  const copy = ui[lang].projects.post;
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const isOpen = activeIndex !== null;
  const active = activeIndex !== null ? items[activeIndex] : null;

  const close = useCallback(() => setActiveIndex(null), []);

  const step = useCallback(
    (delta: number) => {
      setActiveIndex((previous) => {
        if (previous === null || items.length === 0) return previous;
        return (previous + delta + items.length) % items.length;
      });
    },
    [items.length],
  );

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        step(lang === 'fa' ? -1 : 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        step(lang === 'fa' ? 1 : -1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    const raf = window.requestAnimationFrame(() => closeRef.current?.focus());
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.cancelAnimationFrame(raf);
      triggerRef.current?.focus();
    };
  }, [isOpen, close, step, lang]);

  if (items.length === 0) return null;

  return (
    <>
      <div
        data-media-gallery
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
      >
        {items.map((item, index) => (
          <figure
            key={`${item.src}-${index}`}
            className="group overflow-hidden rounded-2xl border border-border-subtle bg-bg-surface/70"
          >
            <button
              type="button"
              data-gallery-item={index}
              onClick={(event) => {
                triggerRef.current = event.currentTarget;
                setActiveIndex(index);
              }}
              aria-label={`${copy.galleryOpen}: ${item.alt}`}
              className="relative block w-full cursor-zoom-in overflow-hidden"
            >
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                decoding="async"
                className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </button>
            {item.caption && (
              <figcaption className="px-4 py-3 text-[12px] leading-relaxed text-text-secondary">
                {item.caption}
              </figcaption>
            )}
          </figure>
        ))}
      </div>

      {isOpen &&
        active &&
        activeIndex !== null &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={copy.galleryLabel}
            data-lightbox
            onClick={close}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm sm:p-8"
          >
            <div
              className="relative flex w-full max-w-5xl flex-col"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3 pb-3 text-white/80">
                <span dir="ltr" className="font-mono text-[11px] tracking-[0.12em]">
                  {activeIndex + 1} / {items.length}
                </span>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={close}
                  aria-label={copy.galleryClose}
                  className="grid h-10 w-10 place-items-center rounded-xl border border-white/15 bg-white/5 text-white/85 transition-colors hover:bg-white/15 hover:text-white"
                >
                  <X className="h-[18px] w-[18px]" aria-hidden="true" />
                </button>
              </div>

              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black/45">
                <img
                  src={active.src}
                  alt={active.alt}
                  loading="eager"
                  decoding="async"
                  className="max-h-[70vh] w-full object-contain"
                />

                {items.length > 1 && (
                  <>
                    <button
                      type="button"
                      data-lightbox-prev
                      onClick={() => step(-1)}
                      aria-label={copy.galleryPrev}
                      className="absolute start-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-slate-950/60 text-white/90 backdrop-blur-sm transition-colors hover:bg-slate-950/85 hover:text-white"
                    >
                      <ChevronLeft className="h-5 w-5 rtl:-scale-x-100" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      data-lightbox-next
                      onClick={() => step(1)}
                      aria-label={copy.galleryNext}
                      className="absolute end-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-slate-950/60 text-white/90 backdrop-blur-sm transition-colors hover:bg-slate-950/85 hover:text-white"
                    >
                      <ChevronRight className="h-5 w-5 rtl:-scale-x-100" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>

              <div className="mt-3 flex items-start justify-between gap-4">
                <p className="text-[13px] leading-relaxed text-white/85">
                  {active.caption ?? active.alt}
                </p>
                <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">
                  {copy.galleryTitle}
                </span>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
