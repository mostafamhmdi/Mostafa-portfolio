export const languages = ['en', 'fa'] as const;

export type Lang = (typeof languages)[number];
export type Direction = 'ltr' | 'rtl';

export const defaultLang: Lang = 'en';

export const languageConfig: Record<
  Lang,
  {
    label: string;
    nativeLabel: string;
    dir: Direction;
    htmlLang: string;
    ogLocale: string;
  }
> = {
  en: {
    label: 'English',
    nativeLabel: 'English',
    dir: 'ltr',
    htmlLang: 'en',
    ogLocale: 'en_US',
  },
  fa: {
    label: 'Persian',
    nativeLabel: 'فارسی',
    dir: 'rtl',
    htmlLang: 'fa',
    ogLocale: 'fa_IR',
  },
};

export function isLang(value: string | undefined): value is Lang {
  return value === 'en' || value === 'fa';
}

export function getLangFromUrl(url: URL): Lang {
  const segment = url.pathname.split('/').filter(Boolean)[0];
  return isLang(segment) ? segment : defaultLang;
}

export function getDirection(lang: Lang): Direction {
  return languageConfig[lang].dir;
}

export function getAlternateLang(lang: Lang): Lang {
  return lang === 'en' ? 'fa' : 'en';
}

/** Build a canonical localized path, e.g. getLocalizedPath('fa', 'blog') -> '/fa/blog/'. */
export function getLocalizedPath(lang: Lang, path = ''): string {
  const cleanPath = path.replace(/^\/+|\/+$/g, '');
  return cleanPath ? `/${lang}/${cleanPath}/` : `/${lang}/`;
}

/** Point the current URL at the same page in another language, preserving query/hash. */
export function switchLangPath(url: URL, targetLang: Lang): string {
  const segments = url.pathname.split('/').filter(Boolean);
  if (isLang(segments[0])) {
    segments.shift();
  }
  return `${getLocalizedPath(targetLang, segments.join('/'))}${url.search}${url.hash}`;
}
