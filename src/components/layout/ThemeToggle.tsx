import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import type { LangUi } from '../../i18n/ui';
import { getTheme, THEME_EVENT, toggleTheme } from './theme';

interface ThemeToggleProps {
  labels: LangUi['theme'];
  /** Renders the action label next to the icon (used in the mobile drawer). */
  withLabel?: boolean;
  className?: string;
}

export default function ThemeToggle({ labels, withLabel = false, className = '' }: ThemeToggleProps) {
  const [ready, setReady] = useState(false);
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const sync = () => {
      setIsDark(getTheme() === 'dark');
      setReady(true);
    };
    sync();
    const onChange = () => sync();
    window.addEventListener(THEME_EVENT, onChange);
    window.addEventListener('storage', onChange);
    return () => {
      window.removeEventListener(THEME_EVENT, onChange);
      window.removeEventListener('storage', onChange);
    };
  }, []);

  const label = !ready ? labels.toggle : isDark ? labels.switchToLight : labels.switchToDark;

  if (withLabel) {
    return (
      <button
        type="button"
        onClick={() => toggleTheme()}
        aria-label={label}
        title={label}
        className={`flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3.5 text-start text-[15px] font-medium text-text-primary transition-colors hover:bg-bg-elevated/80 ${className}`}
      >
        <span className="flex items-center gap-3">
          <span className="grid h-8 w-8 place-items-center rounded-lg border border-border-subtle bg-bg-primary/50 text-text-secondary">
            <Moon aria-hidden="true" className="h-4 w-4 dark:hidden" />
            <Sun aria-hidden="true" className="hidden h-4 w-4 dark:block" />
          </span>
          <span>{labels.toggle}</span>
        </span>
        <span className="text-xs font-normal text-text-secondary">
          {ready ? (isDark ? labels.switchToLight : labels.switchToDark) : ''}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toggleTheme()}
      aria-label={label}
      title={label}
      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-bg-surface/50 text-text-secondary transition-colors hover:border-border-strong hover:bg-bg-elevated/70 hover:text-text-primary ${className}`}
    >
      <Moon aria-hidden="true" className="h-4 w-4 dark:hidden" />
      <Sun aria-hidden="true" className="hidden h-4 w-4 dark:block" />
    </button>
  );
}
