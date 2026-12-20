import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Globe, Menu, Search, X } from 'lucide-react';
import type { Direction, Lang } from '../../i18n/config';
import type { LangUi } from '../../i18n/ui';
import ThemeToggle from './ThemeToggle';
import { PALETTE_OPEN_EVENT, PALETTE_STATE_EVENT, type PaletteStateDetail } from './events';
import { trapTabKey, useBodyScrollLock } from './useDialog';

interface NavbarProps {
  lang: Lang;
  dir: Direction;
  alternateLang: Lang;
  switchHref: string;
  brandName: string;
  copy: LangUi;
  /** Current localized pathname; used for active route highlight before hydration. */
  currentPath?: string;
}

const SECTION_IDS = ['about', 'stack', 'experience', 'projects', 'education', 'writing', 'contact'] as const;
type SectionId = (typeof SECTION_IDS)[number];

function normalizePathname(value: string): string {
  if (!value) return '/';
  const withSlash = value.endsWith('/') ? value : `${value}/`;
  return withSlash.replace(/\/{2,}/g, '/');
}

function SignalMark() {
  return (
    <span className="relative grid h-8 w-8 shrink-0 place-items-center">
      <svg viewBox="0 0 28 28" className="h-8 w-8" fill="none" aria-hidden="true">
        <rect
          x="1"
          y="1"
          width="26"
          height="26"
          rx="8"
          className="fill-bg-surface/70 stroke-border-strong"
          strokeWidth="1"
        />
        <path
          d="M6 15h3.2l2.1-6.2 3.9 12 2.3-8.4 1.6 4.2h0.9"
          className="stroke-accent-primary"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="22" cy="16.6" r="1.5" className="fill-accent-metric" />
      </svg>
    </span>
  );
}

export default function Navbar({
  lang,
  dir,
  alternateLang,
  switchHref,
  brandName,
  copy,
  currentPath,
}: NavbarProps) {
  const homeHref = `/${lang}/`;
  const blogHref = `/${lang}/blog/`;
  const projectsHref = `/${lang}/projects/`;
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<SectionId | null>(null);
  const [pathname, setPathname] = useState(() =>
    normalizePathname(currentPath ?? `/${lang}/`),
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMac, setIsMac] = useState(false);
  const [mounted, setMounted] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const isHomeRoute = pathname === homeHref;
  const isBlogRoute = pathname === blogHref || pathname.startsWith(blogHref);
  const isProjectsRoute = pathname === projectsHref || pathname.startsWith(projectsHref);

  type NavLink = {
    id: SectionId | 'blog';
    label: string;
    kind: 'section' | 'route';
    href: string;
    active: boolean;
    meta: string;
  };

  const navLinks: NavLink[] = [
    { id: 'about', label: copy.nav.about, kind: 'section', href: isHomeRoute ? '#about' : `${homeHref}#about`, active: isHomeRoute && activeId === 'about', meta: '#about' },
    { id: 'stack', label: copy.nav.stack, kind: 'section', href: isHomeRoute ? '#stack' : `${homeHref}#stack`, active: isHomeRoute && activeId === 'stack', meta: '#stack' },
    { id: 'experience', label: copy.nav.experience, kind: 'section', href: isHomeRoute ? '#experience' : `${homeHref}#experience`, active: isHomeRoute && activeId === 'experience', meta: '#experience' },
    { id: 'projects', label: copy.nav.projects, kind: 'route', href: projectsHref, active: isProjectsRoute || (isHomeRoute && activeId === 'projects'), meta: `/${lang}/projects/` },
    { id: 'education', label: copy.nav.education, kind: 'section', href: isHomeRoute ? '#education' : `${homeHref}#education`, active: isHomeRoute && activeId === 'education', meta: '#education' },
    { id: 'blog', label: copy.nav.blog, kind: 'route', href: blogHref, active: isBlogRoute, meta: `/${lang}/blog/` },
    { id: 'contact', label: copy.nav.contact, kind: 'section', href: isHomeRoute ? '#contact' : `${homeHref}#contact`, active: isHomeRoute && activeId === 'contact', meta: '#contact' },
  ];

  useBodyScrollLock(menuOpen);

  useEffect(() => {
    setMounted(true);
    const agent = navigator.userAgent || '';
    setIsMac(/Mac|iPhone|iPad|iPod/i.test(agent));
  }, []);

  // Keep active-route state in sync with Astro ClientRouter navigations.
  useEffect(() => {
    const syncPathname = () => setPathname(normalizePathname(window.location.pathname));
    syncPathname();
    document.addEventListener('astro:page-load', syncPathname);
    window.addEventListener('popstate', syncPathname);
    return () => {
      document.removeEventListener('astro:page-load', syncPathname);
      window.removeEventListener('popstate', syncPathname);
    };
  }, []);

  // Scroll elevation + active section highlight (home route only).
  useEffect(() => {
    let raf = 0;
    const update = () => {
      // Ignore detached instances left behind by Astro view transitions.
      if (headerRef.current && !headerRef.current.isConnected) return;
      setScrolled(window.scrollY > 12);
      if (pathname !== homeHref) {
        setActiveId((prev) => (prev === null ? prev : null));
        return;
      }
      let current: SectionId | null = null;
      const offset = 132;
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= offset) current = id;
      }
      setActiveId((prev) => (prev === current ? prev : current));
    };
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        update();
      });
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [homeHref, pathname]);

  // Close the drawer if the command palette opens.
  useEffect(() => {
    const onPaletteState = (event: Event) => {
      if (!headerRef.current?.isConnected) return;
      const detail = (event as CustomEvent<PaletteStateDetail>).detail;
      if (detail?.open) setMenuOpen(false);
    };
    window.addEventListener(PALETTE_STATE_EVENT, onPaletteState);
    return () => window.removeEventListener(PALETTE_STATE_EVENT, onPaletteState);
  }, []);

  // Drawer keyboard handling, focus restoration, and initial focus.
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (!headerRef.current?.isConnected) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        setMenuOpen(false);
        return;
      }
      trapTabKey(event, drawerRef.current);
    };
    window.addEventListener('keydown', onKeyDown);
    const raf = window.requestAnimationFrame(() => closeButtonRef.current?.focus());
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.cancelAnimationFrame(raf);
      menuButtonRef.current?.focus();
    };
  }, [menuOpen]);

  const openPalette = useCallback(() => {
    setMenuOpen(false);
    window.dispatchEvent(new CustomEvent(PALETTE_OPEN_EVENT));
  }, []);

  const handleLanguageSwitch = useCallback(() => {
    try {
      localStorage.setItem('lang', alternateLang);
    } catch {
      // Storage may be unavailable; the route still changes.
    }
  }, [alternateLang]);

  const closeDrawer = useCallback(() => setMenuOpen(false), []);

  const offscreenX = dir === 'ltr' ? '100%' : '-100%';

  return (
    <>
      <header ref={headerRef} data-site-navbar className="fixed inset-x-0 top-0 z-50">
        <div className="mx-auto w-full max-w-7xl px-3 pt-3 sm:px-6 sm:pt-4">
          <div
            className={`flex h-14 items-center justify-between gap-2 rounded-2xl border px-2.5 backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-300 sm:px-3.5 lg:grid lg:grid-cols-[1fr_auto_1fr] ${
              scrolled
                ? 'border-border-strong bg-bg-primary/85 shadow-[0_20px_50px_-26px_rgba(2,6,23,0.75)]'
                : 'border-border-subtle bg-bg-primary/65 shadow-[0_10px_34px_-26px_rgba(2,6,23,0.55)]'
            }`}
          >
            {/* Start: signal mark + localized brand + pulsing status dot */}
            <a
              href={homeHref}
              aria-label={`${brandName} — ${copy.nav.home}`}
              className="group flex min-w-0 items-center gap-2.5 rounded-xl px-1 py-1.5 lg:justify-self-start"
            >
              <SignalMark />
              <span className="max-w-[6.25rem] truncate text-[14px] font-semibold tracking-[-0.01em] text-text-primary min-[420px]:max-w-[10rem] sm:max-w-none sm:text-[15px]">
                {brandName}
              </span>
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-primary opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent-primary shadow-[0_0_10px_var(--accent-primary)]" />
              </span>
            </a>

            {/* Center: localized section links + blog archive */}
            <nav aria-label={copy.nav.primaryLabel} className="hidden items-center gap-0.5 lg:flex">
              {navLinks.map((link) => {
                const isActive = link.active;
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    data-nav-link={link.id}
                    onClick={() => {
                      if (link.kind === 'section') setActiveId(link.id as SectionId);
                    }}
                    aria-current={
                      isActive ? (link.kind === 'route' && !isHomeRoute ? 'page' : 'location') : undefined
                    }
                    className={`relative rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors xl:px-3 xl:text-[13.5px] ${
                      isActive ? 'text-text-primary' : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="navbar-active-pill"
                        className="absolute inset-0 -z-10 rounded-lg border border-accent-primary/25 bg-accent-primary/10"
                        transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    )}
                    {link.label}
                  </a>
                );
              })}
            </nav>

            {/* End: palette trigger, language switch, theme toggle, mobile menu */}
            <div className="flex shrink-0 items-center gap-1 sm:gap-1.5 lg:justify-self-end">
              <button
                type="button"
                onClick={openPalette}
                aria-label={copy.search.open}
                aria-haspopup="dialog"
                aria-keyshortcuts="Meta+K Control+K"
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-border-subtle bg-bg-surface/50 px-2 text-xs font-medium text-text-secondary transition-colors hover:border-border-strong hover:bg-bg-elevated/70 hover:text-text-primary sm:px-2.5"
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden xl:inline">{copy.search.openShort}</span>
                <kbd
                  dir="ltr"
                  className="hidden rounded border border-border-subtle bg-bg-primary/60 px-1.5 py-0.5 font-mono text-[10px] leading-none text-text-secondary sm:inline-block"
                >
                  {isMac ? '⌘K' : 'Ctrl K'}
                </kbd>
              </button>

              <a
                href={switchHref}
                hrefLang={alternateLang}
                lang={alternateLang}
                onClick={handleLanguageSwitch}
                aria-label={copy.language.switchLabel}
                title={copy.language.switchLabel}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-bg-surface/50 px-2 text-xs font-medium text-text-secondary transition-colors hover:border-border-strong hover:bg-bg-elevated/70 hover:text-text-primary sm:px-2.5"
              >
                <Globe className="hidden h-3.5 w-3.5 sm:block" aria-hidden="true" />
                <span>{copy.language.switchTo}</span>
              </a>

              <ThemeToggle labels={copy.theme} />

              <button
                ref={menuButtonRef}
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-label={menuOpen ? copy.nav.closeMenu : copy.nav.openMenu}
                aria-expanded={menuOpen}
                aria-controls="mobile-nav-drawer"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-bg-surface/50 text-text-secondary transition-colors hover:border-border-strong hover:bg-bg-elevated/70 hover:text-text-primary lg:hidden"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {menuOpen && (
              <div className="lg:hidden">
                <motion.div
                  key="drawer-backdrop"
                  role="presentation"
                  onClick={closeDrawer}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.2 }}
                  className="fixed inset-0 z-[60] bg-slate-950/50 backdrop-blur-[3px]"
                />
                <motion.aside
                  key="drawer-panel"
                  id="mobile-nav-drawer"
                  ref={drawerRef}
                  dir={dir}
                  lang={lang}
                  role="dialog"
                  aria-modal="true"
                  aria-label={copy.nav.menuLabel}
                  initial={reduceMotion ? { opacity: 0 } : { x: offscreenX, opacity: 0.6 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { x: offscreenX, opacity: 0.6 }}
                  transition={{ type: 'tween', ease: [0.22, 1, 0.36, 1], duration: reduceMotion ? 0 : 0.3 }}
                  className={`palette-scroll fixed inset-y-0 z-[70] flex w-[min(21.5rem,86vw)] flex-col overflow-y-auto border-border-subtle bg-bg-surface/95 text-text-primary shadow-[0_0_80px_-10px_rgba(2,6,23,0.7)] backdrop-blur-xl ${
                    dir === 'ltr' ? 'right-0 border-l' : 'left-0 border-r'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <SignalMark />
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-text-secondary">{copy.nav.menuTitle}</p>
                        <p className="truncate text-sm font-semibold text-text-primary">{brandName}</p>
                      </div>
                    </div>
                    <button
                      ref={closeButtonRef}
                      type="button"
                      onClick={closeDrawer}
                      aria-label={copy.nav.closeMenu}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-bg-primary/40 text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <nav aria-label={copy.nav.menuLabel} className="flex flex-col gap-0.5 px-3 py-4">
                    {navLinks.map((link) => (
                      <a
                        key={link.id}
                        href={link.href}
                        data-nav-link={link.id}
                        aria-current={
                          link.active
                            ? link.kind === 'route' && !isHomeRoute
                              ? 'page'
                              : 'location'
                            : undefined
                        }
                        onClick={() => {
                          if (link.kind === 'section') setActiveId(link.id as SectionId);
                          setMenuOpen(false);
                        }}
                        className={`flex items-center justify-between gap-3 rounded-xl px-3 py-3 text-[15px] font-medium transition-colors hover:bg-bg-elevated/80 ${
                          link.active ? 'bg-accent-primary/10 text-accent-primary' : 'text-text-primary'
                        }`}
                      >
                        <span>{link.label}</span>
                        <span dir="ltr" className="font-mono text-[10px] text-text-secondary/55">
                          {link.meta}
                        </span>
                      </a>
                    ))}
                  </nav>

                  <div className="mx-5 border-t border-border-subtle" />

                  <div className="flex flex-col gap-0.5 px-3 py-4">
                    <button
                      type="button"
                      onClick={openPalette}
                      className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-3 text-start text-[15px] font-medium text-text-primary transition-colors hover:bg-bg-elevated/80"
                    >
                      <span className="flex items-center gap-3">
                        <span className="grid h-8 w-8 place-items-center rounded-lg border border-border-subtle bg-bg-primary/50 text-text-secondary">
                          <Search className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span>{copy.search.openShort}</span>
                      </span>
                      <kbd
                        dir="ltr"
                        className="rounded border border-border-subtle bg-bg-primary/60 px-1.5 py-0.5 font-mono text-[10px] leading-none text-text-secondary"
                      >
                        {isMac ? '⌘K' : 'Ctrl K'}
                      </kbd>
                    </button>

                    <a
                      href={switchHref}
                      hrefLang={alternateLang}
                      lang={alternateLang}
                      onClick={() => {
                        handleLanguageSwitch();
                        setMenuOpen(false);
                      }}
                      aria-label={copy.language.switchLabel}
                      className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-3 text-[15px] font-medium text-text-primary transition-colors hover:bg-bg-elevated/80"
                    >
                      <span className="flex items-center gap-3">
                        <span className="grid h-8 w-8 place-items-center rounded-lg border border-border-subtle bg-bg-primary/50 text-text-secondary">
                          <Globe className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span>{copy.language.switchTo}</span>
                      </span>
                      <span className="font-mono text-[10px] text-text-secondary/55" dir="ltr">
                        {alternateLang.toUpperCase()}
                      </span>
                    </a>

                    <ThemeToggle labels={copy.theme} withLabel />
                  </div>

                  <div className="mt-auto flex items-center gap-2.5 border-t border-border-subtle px-5 py-4">
                    <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-primary opacity-60" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-accent-primary" />
                    </span>
                    <p className="text-[11px] leading-relaxed text-text-secondary">{copy.hero.eyebrow}</p>
                  </div>
                </motion.aside>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
