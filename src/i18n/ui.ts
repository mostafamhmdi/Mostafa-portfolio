import type { Lang } from './config';

export const ui = {
  en: {
    meta: {
      title: 'Mostafa Mohammadi — AI Engineer',
      description:
        'Portfolio of Mostafa Mohammadi, AI Engineer specializing in NLP, audio AI, and multimodal models.',
    },
    theme: {
      toggle: 'Toggle color theme',
      switchToLight: 'Switch to light',
      switchToDark: 'Switch to dark',
    },
    language: {
      switchTo: 'فارسی',
      switchLabel: 'Switch language to Persian',
    },
    sandbox: {
      badge: 'Phase 0 verification',
      heading: 'Design system foundation',
      intro:
        'This temporary card confirms theme tokens, bilingual routing, and typefaces before content and sections are built.',
      typographyLabel: 'Typography',
      paletteLabel: 'Color tokens',
      englishSample: 'Mostafa Mohammadi, AI Engineer',
      persianSample: 'مصطفی محمدی، مهندس هوش مصنوعی',
      monoSample: 'bge-m3 · 400K+ msgs/day · 91% LeNet baseline',
      directionNote: 'English pages use Plus Jakarta Sans with left-to-right layout.',
    },
  },
  fa: {
    meta: {
      title: 'مصطفی محمدی — مهندس هوش مصنوعی',
      description:
        'نمونه‌کار مصطفی محمدی، مهندس هوش مصنوعی متخصص در پردازش زبان طبیعی، هوش مصنوعی صوتی و مدل‌های چندوجهی.',
    },
    theme: {
      toggle: 'تغییر پوسته رنگی',
      switchToLight: 'تغییر به روشن',
      switchToDark: 'تغییر به تیره',
    },
    language: {
      switchTo: 'English',
      switchLabel: 'تغییر زبان به انگلیسی',
    },
    sandbox: {
      badge: 'بررسی فاز ۰',
      heading: 'پایه سیستم طراحی',
      intro:
        'این کارت موقت، توکن‌های رنگی، مسیریابی دوزبانه و فونت‌ها را پیش از ساخت محتوا و بخش‌ها بررسی می‌کند.',
      typographyLabel: 'تایپوگرافی',
      paletteLabel: 'توکن‌های رنگی',
      englishSample: 'Mostafa Mohammadi, AI Engineer',
      persianSample: 'مصطفی محمدی، مهندس هوش مصنوعی',
      monoSample: 'bge-m3 · 400K+ msgs/day · 91% LeNet baseline',
      directionNote: 'صفحه‌های فارسی با فونت وزیرمتن و چیدمان راست‌به‌چپ نمایش داده می‌شوند.',
    },
  },
} as const;

export function getTranslations(lang: Lang) {
  return ui[lang];
}
