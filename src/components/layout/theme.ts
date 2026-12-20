export type Theme = 'dark' | 'light';

export const THEME_EVENT = 'portfolio:themechange';

/** Read the active theme from the <html> element (BaseLayout applies it before paint). */
export function getTheme(): Theme {
  if (typeof document === 'undefined') return 'dark';
  return document.documentElement.classList.contains('light') ? 'light' : 'dark';
}

/** Apply a theme to <html>, persist it, and notify listeners. */
export function applyTheme(theme: Theme): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.remove('dark', 'light');
  root.classList.add(theme);
  root.style.colorScheme = theme;
  try {
    localStorage.setItem('theme', theme);
  } catch {
    // Storage may be unavailable (private mode); the class change still applies.
  }
  window.dispatchEvent(new CustomEvent<Theme>(THEME_EVENT, { detail: theme }));
}

export function toggleTheme(): Theme {
  const next: Theme = getTheme() === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  return next;
}
