import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { Lang } from '../../i18n/config';
import { ui } from '../../i18n/ui';

interface BibtexBoxProps {
  bibtex: string;
  lang: Lang;
}

type CopyState = 'idle' | 'copied' | 'failed';

async function writeClipboard(text: string): Promise<boolean> {
  let succeeded = false;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      succeeded = true;
    }
  } catch {
    succeeded = false;
  }
  if (!succeeded) {
    try {
      const area = document.createElement('textarea');
      area.value = text;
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
  return succeeded;
}

export default function BibtexBox({ bibtex, lang }: BibtexBoxProps) {
  const copy = ui[lang].blog.post.dataset;
  const postCopy = ui[lang].blog.post;
  const [state, setState] = useState<CopyState>('idle');
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const handleCopy = useCallback(async () => {
    const ok = await writeClipboard(bibtex);
    const next: CopyState = ok ? 'copied' : 'failed';
    setState(next);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setState('idle'), ok ? 2200 : 3000);
  }, [bibtex]);

  const buttonLabel =
    state === 'copied' ? copy.bibtexCopied : state === 'failed' ? copy.bibtexCopyFailed : copy.bibtexCopy;

  return (
    <section
      data-bibtex-box
      aria-labelledby="bibtex-heading"
      className="overflow-hidden rounded-2xl border border-border-subtle bg-bg-surface/70"
    >
      <div className="flex flex-col gap-3 border-b border-border-subtle px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-accent-metric rtl:tracking-normal">
              BibTeX
            </span>
            <span aria-hidden="true" className="h-px w-5 bg-border-strong" />
            <h3
              id="bibtex-heading"
              className="text-[13.5px] font-semibold tracking-[-0.01em] text-text-primary rtl:tracking-normal"
            >
              {copy.bibtexTitle}
            </h3>
          </div>
          <p className="mt-1 text-[12px] leading-relaxed text-text-secondary">{copy.bibtexLead}</p>
        </div>

        <button
          type="button"
          onClick={() => void handleCopy()}
          data-bibtex-copy
          data-bibtex-state={state}
          aria-label={copy.bibtexCopy}
          className={`inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-xl border px-3.5 text-[12px] font-semibold transition-[border-color,background-color,color] duration-200 ${
            state === 'copied'
              ? 'border-accent-primary/40 bg-accent-primary/10 text-accent-primary'
              : state === 'failed'
                ? 'border-accent-metric/40 bg-accent-metric/10 text-accent-metric'
                : 'border-border-strong bg-bg-elevated/55 text-text-primary hover:border-accent-primary/45 hover:text-accent-primary'
          }`}
        >
          {state === 'copied' ? (
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Copy className="h-3.5 w-3.5 text-accent-primary" aria-hidden="true" />
          )}
          <span>{buttonLabel}</span>
        </button>
      </div>

      <pre
        dir="ltr"
        className="m-0 max-w-full overflow-x-auto bg-bg-primary/60 p-4 text-left font-mono text-[11.5px] leading-[1.75] text-text-secondary sm:p-5 sm:text-[12px]"
      >
        <code data-bibtex-content>{bibtex.trim()}</code>
      </pre>

      <span
        role="status"
        aria-live="polite"
        data-bibtex-status
        className="sr-only"
      >
        {state === 'copied' ? postCopy.copied : state === 'failed' ? copy.bibtexCopyFailed : ''}
      </span>
    </section>
  );
}
