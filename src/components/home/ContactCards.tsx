import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Mail,
  Phone,
  Send,
} from 'lucide-react';
import type { Lang } from '../../i18n/config';
import { contacts } from '../../data/profile';
import { ui } from '../../i18n/ui';
import { GITHUB_PATH, LINKEDIN_PATH } from '../icons/brandPaths';

interface ContactCardsProps {
  lang: Lang;
}

interface Channel {
  key: string;
  title: string;
  subtitle: string;
  handle: string;
  href: string;
  icon: React.ReactNode;
  external?: boolean;
  download?: boolean;
}

function trackSpotlight(event: PointerEvent<HTMLElement>) {
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty('--sx', `${event.clientX - rect.left}px`);
  el.style.setProperty('--sy', `${event.clientY - rect.top}px`);
}

function GitHubGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden="true">
      <path d={GITHUB_PATH} />
    </svg>
  );
}

function LinkedInGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden="true">
      <path d={LINKEDIN_PATH} />
    </svg>
  );
}

function HuggingFaceGlyph() {
  return (
    <span
      dir="ltr"
      aria-hidden="true"
      className="font-mono text-[11px] font-bold leading-none tracking-[-0.04em]"
    >
      HF
    </span>
  );
}

export default function ContactCards({ lang }: ContactCardsProps) {
  const t = ui[lang];
  const copy = t.contact;
  const section = t.sections.contact;
  const reduceMotion = useReducedMotion();

  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<'copied' | 'failed' | null>(null);
  const copiedTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (copiedTimerRef.current) window.clearTimeout(copiedTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    },
    [],
  );

  const showToast = useCallback((kind: 'copied' | 'failed') => {
    setToast(kind);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), kind === 'copied' ? 2200 : 2600);
  }, []);

  const handleCopy = useCallback(async () => {
    let succeeded = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(contacts.email);
        succeeded = true;
      }
    } catch {
      succeeded = false;
    }
    if (!succeeded) {
      try {
        const area = document.createElement('textarea');
        area.value = contacts.email;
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
  }, [showToast]);

  const channels: Channel[] = [
    {
      key: 'github',
      title: copy.channels.github.title,
      subtitle: copy.channels.github.subtitle,
      handle: copy.channels.github.handle,
      href: contacts.github,
      icon: <GitHubGlyph />,
      external: true,
    },
    {
      key: 'huggingface',
      title: copy.channels.huggingface.title,
      subtitle: copy.channels.huggingface.subtitle,
      handle: copy.channels.huggingface.handle,
      href: contacts.huggingface,
      icon: <HuggingFaceGlyph />,
      external: true,
    },
    {
      key: 'linkedin',
      title: copy.channels.linkedin.title,
      subtitle: copy.channels.linkedin.subtitle,
      handle: copy.channels.linkedin.handle,
      href: contacts.linkedin,
      icon: <LinkedInGlyph />,
      external: true,
    },
    {
      key: 'telegram',
      title: copy.channels.telegram.title,
      subtitle: copy.channels.telegram.subtitle,
      handle: copy.channels.telegram.handle,
      href: contacts.telegram,
      icon: <Send className="h-[18px] w-[18px] rtl:-scale-x-100" aria-hidden="true" />,
      external: true,
    },
    {
      key: 'phone',
      title: copy.channels.phone.title,
      subtitle: copy.channels.phone.subtitle,
      handle: copy.channels.phone.handle,
      href: contacts.phoneHref,
      icon: <Phone className="h-[18px] w-[18px]" aria-hidden="true" />,
    },
    {
      key: 'resume',
      title: copy.channels.resume.title,
      subtitle: copy.channels.resume.subtitle,
      handle: copy.channels.resume.handle,
      href: contacts.cvUrl,
      icon: <Download className="h-[18px] w-[18px]" aria-hidden="true" />,
      download: true,
    },
  ];

  return (
    <section
      id="contact"
      data-section="contact"
      className="relative scroll-mt-24 py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <header className="max-w-3xl" data-section-header>
          <div className="section-eyebrow">
            <span dir="ltr" className="section-index">
              07<span className="section-slash"> //</span>
            </span>
            <span className="section-label">{section.eyebrow}</span>
            <span className="section-rule" aria-hidden="true" />
          </div>
          <h2 className="section-title">{section.title}</h2>
          <p className="section-lead">{section.lead}</p>
        </header>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {/* Featured wide email card */}
          <div
            onPointerMove={trackSpotlight}
            data-contact-email
            className="spot-card group relative overflow-hidden rounded-2xl border border-border-subtle bg-bg-surface p-6 transition-[background-color,border-color] duration-300 hover:bg-bg-elevated/30 sm:col-span-2 sm:p-8 lg:col-span-3"
          >
            <span aria-hidden="true" className="spot-border" />
            <span aria-hidden="true" className="spot-surface" />

            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-accent-primary/30 bg-accent-primary/10 text-accent-primary">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-accent-primary rtl:normal-case rtl:tracking-normal">
                    {copy.emailTitle}
                  </span>
                </div>

                <p className="mt-4 text-[15px] font-semibold leading-tight tracking-[-0.02em] text-text-primary min-[420px]:text-[17.5px] sm:text-2xl lg:text-[26px]">
                  <bdi dir="ltr" className="break-all font-mono">
                    {contacts.email}
                  </bdi>
                </p>
                <p className="mt-2 text-[13.5px] leading-relaxed text-text-secondary">
                  {copy.emailHint}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  data-copy-email
                  data-copied={copied ? 'true' : 'false'}
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-border-strong bg-bg-elevated/60 px-4 text-[13px] font-semibold text-text-primary transition-[border-color,background-color,transform] duration-200 hover:-translate-y-0.5 hover:border-accent-primary/55 hover:bg-bg-elevated active:translate-y-0"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-accent-primary" aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4 text-accent-primary" aria-hidden="true" />
                  )}
                  <span>{copied ? copy.copied : copy.copy}</span>
                </button>

                <a
                  href={`mailto:${contacts.email}`}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-accent-primary px-4 text-[13px] font-semibold text-white shadow-[0_14px_36px_-14px_color-mix(in_srgb,var(--accent-primary)_75%,transparent)] transition-[transform,filter] duration-200 hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 dark:text-[#041018]"
                >
                  <Send className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
                  {copy.sendEmail}
                </a>
              </div>
            </div>
          </div>

          {/* Direct platform cards */}
          {channels.map((channel) => (
            <a
              key={channel.key}
              href={channel.href}
              onPointerMove={trackSpotlight}
              data-contact-card={channel.key}
              {...(channel.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              {...(channel.download ? { download: '' } : {})}
              aria-label={
                channel.external
                  ? `${channel.title} — ${channel.handle} (${copy.opensNewTab})`
                  : `${channel.title} — ${channel.handle}`
              }
              className="spot-card group flex h-full flex-col justify-between gap-6 rounded-2xl border border-border-subtle bg-bg-surface p-5 transition-[border-color,background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-bg-elevated/35 sm:p-6"
            >
              <span aria-hidden="true" className="spot-border" />
              <span aria-hidden="true" className="spot-surface" />

              <div className="relative flex items-start justify-between gap-3">
                <span
                  aria-hidden="true"
                  className="grid h-10 w-10 place-items-center rounded-xl border border-border-subtle bg-bg-elevated/70 text-accent-primary transition-colors duration-300 group-hover:border-accent-primary/40"
                >
                  {channel.icon}
                </span>
                <span
                  aria-hidden="true"
                  className="text-text-secondary/55 transition-colors duration-200 group-hover:text-accent-primary"
                >
                  <ArrowUpRight className="contact-arrow h-4 w-4" />
                </span>
              </div>

              <div className="relative min-w-0">
                <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-text-primary">
                  {channel.title}
                </h3>
                <p className="mt-1 text-[13px] leading-relaxed text-text-secondary">
                  {channel.subtitle}
                </p>
                <p className="mt-3 truncate font-mono text-[11.5px] leading-none text-text-secondary/85">
                  <bdi dir="ltr">{channel.handle}</bdi>
                </p>
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* Floating copy toast */}
      <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[80] flex justify-center px-4">
        <AnimatePresence>
          {toast && (
            <motion.div
              key="contact-copy-toast"
              role="status"
              aria-live="polite"
              data-copy-toast={toast}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-border-strong bg-bg-elevated/95 px-4 py-2.5 text-[13px] font-semibold text-text-primary shadow-[0_24px_60px_-20px_rgba(2,6,23,0.65)] backdrop-blur-xl"
            >
              <Check className="h-4 w-4 text-accent-primary" aria-hidden="true" />
              <span>{toast === 'copied' ? copy.copiedToast : copy.copyFailed}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
