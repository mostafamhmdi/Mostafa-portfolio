import { getCollection } from 'astro:content';
import type { PaletteItem } from '../components/layout/types';
import { contacts } from '../data/profile';
import { ui } from '../i18n/ui';
import { blogIndexPath, blogPostPath, getPublishedPosts } from './blog';
import { projectPath } from './projects';
import type { Lang } from '../i18n/config';

interface PaletteOptions {
  /** When true, section links are plain in-page hashes. */
  isHome?: boolean;
  /** Localized alternate-language destination used by the switch-language action. */
  switchHref?: string;
}

/** Build the serializable Command Palette index for any localized page. */
export async function buildPaletteItems(
  lang: Lang,
  { isHome = true, switchHref }: PaletteOptions = {},
): Promise<PaletteItem[]> {
  const t = ui[lang];
  const homeBase = `/${lang}/`;
  const anchor = (id: string) => (isHome ? `#${id}` : `${homeBase}#${id}`);

  const sectionItems: PaletteItem[] = [
    {
      id: 'section-about',
      group: 'sections',
      title: t.nav.about,
      subtitle: t.palette.sectionSubtitles.about,
      href: anchor('about'),
      icon: 'section',
      keywords: 'about bio profile cv resume biography درباره بیوگرافی رزومه',
    },
    {
      id: 'section-stack',
      group: 'sections',
      title: t.nav.stack,
      subtitle: t.palette.sectionSubtitles.stack,
      href: anchor('stack'),
      icon: 'section',
      keywords: 'stack skills layers nlp audio ml mlops پشته مهارت‌ها لایه‌ها',
    },
    {
      id: 'section-experience',
      group: 'sections',
      title: t.nav.experience,
      subtitle: t.palette.sectionSubtitles.experience,
      href: anchor('experience'),
      icon: 'section',
      keywords: 'experience career work timeline irandoc quera تجربه کار حرفه‌ای سابقه',
    },
    {
      id: 'section-projects',
      group: 'sections',
      title: t.nav.projects,
      subtitle: t.palette.sectionSubtitles.projects,
      href: anchor('projects'),
      icon: 'project',
      keywords: 'projects case studies portfolio selected work پروژه‌ها مطالعه موردی نمونه‌کار',
    },
    {
      id: 'section-education',
      group: 'sections',
      title: t.nav.education,
      subtitle: t.palette.sectionSubtitles.education,
      href: anchor('education'),
      icon: 'section',
      keywords: 'education degree university kntu quchan leadership تحصیلات دانشگاه مدرک رهبری',
    },
    {
      id: 'section-writing',
      group: 'sections',
      title: t.sections.writing.eyebrow,
      subtitle: t.palette.sectionSubtitles.writing,
      href: anchor('writing'),
      icon: 'blog',
      keywords: 'writing blog datasets latest posts articles releases نوشته‌ها بلاگ داده‌ها',
    },
    {
      id: 'section-contact',
      group: 'sections',
      title: t.nav.contact,
      subtitle: t.palette.sectionSubtitles.contact,
      href: anchor('contact'),
      icon: 'section',
      keywords: 'contact email telegram phone تماس ایمیل تلگرام تلفن',
    },
    {
      id: 'section-blog-archive',
      group: 'sections',
      title: `${t.nav.blog} — ${t.blog.archive.eyebrow}`,
      subtitle: t.palette.sectionSubtitles.blog,
      href: blogIndexPath(lang),
      icon: 'blog',
      keywords: 'blog archive datasets models writing releases بایگانی آرشیو بلاگ مجموعه داده',
    },
  ];

  const actionItems: PaletteItem[] = [
    {
      id: 'action-toggle-theme',
      group: 'actions',
      title: t.palette.actions.toggleTheme,
      subtitle: t.palette.actionDetails.theme,
      action: 'toggle-theme',
      icon: 'theme',
      keywords: 'theme dark light appearance mode ظاهر پوسته تیره روشن',
    },
    {
      id: 'action-switch-language',
      group: 'actions',
      title: t.palette.actions.switchLanguage,
      subtitle: lang === 'en' ? 'فارسی' : 'English',
      action: 'switch-language',
      icon: 'language',
      href: switchHref,
      keywords: `language english persian fa en ${lang === 'en' ? 'fa' : 'en'} زبان فارسی انگلیسی`,
    },
    {
      id: 'action-copy-email',
      group: 'actions',
      title: t.palette.actions.copyEmail,
      subtitle: t.palette.actionDetails.email,
      action: 'copy-email',
      icon: 'email',
      keywords: 'email mail copy contact clipboard ایمیل رایانامه کپی تماس',
    },
    {
      id: 'action-github',
      group: 'actions',
      title: t.palette.actions.openGithub,
      subtitle: t.palette.actionDetails.github,
      action: 'external',
      icon: 'github',
      href: contacts.github,
      keywords: 'github git code profile گیت هاب',
    },
    {
      id: 'action-huggingface',
      group: 'actions',
      title: t.palette.actions.openHuggingface,
      subtitle: t.palette.actionDetails.huggingface,
      action: 'external',
      icon: 'huggingface',
      href: contacts.huggingface,
      keywords: 'hugging face hf models datasets هاگینگ فیس مدل',
    },
    {
      id: 'action-linkedin',
      group: 'actions',
      title: t.palette.actions.openLinkedin,
      subtitle: t.palette.actionDetails.linkedin,
      action: 'external',
      icon: 'linkedin',
      href: contacts.linkedin,
      keywords: 'linkedin network career لینکدین',
    },
  ];

  const [projectEntries, posts] = await Promise.all([
    getCollection('projects', (entry) => entry.data.lang === lang),
    getPublishedPosts(lang),
  ]);

  const projects = [...projectEntries].sort((a, b) => a.data.order - b.data.order);

  const projectItems: PaletteItem[] = projects.map((entry) => ({
    id: `project-${entry.data.slugKey}`,
    group: 'projects',
    title: entry.data.title,
    subtitle: entry.data.tagline,
    meta: `${t.palette.categories[entry.data.category]} · ${entry.data.year}`,
    href: projectPath(lang, entry.data.slugKey),
    icon: 'project',
    keywords: `${entry.data.slugKey} ${entry.data.category} ${entry.data.year} ${entry.data.stack.join(' ')} project پروژه`,
  }));

  const datasetItems: PaletteItem[] = posts
    .filter((entry) => entry.data.postType === 'dataset')
    .map((entry) => {
      const dataset = entry.data.dataset;
      const kind = dataset?.resourceKind ?? 'dataset';
      return {
        id: `dataset-${entry.data.slugKey}`,
        group: 'datasets',
        title: entry.data.title,
        subtitle: entry.data.description,
        meta: t.palette.kinds[kind],
        href: blogPostPath(lang, entry.data.slugKey),
        icon: kind === 'model' ? 'model' : 'dataset',
        keywords: [
          entry.data.slugKey,
          kind,
          dataset?.task ?? '',
          dataset?.format ?? '',
          dataset?.license ?? '',
          ...entry.data.tags,
          ...entry.data.seoKeywords,
          'dataset model مجموعه‌داده مدل',
        ].join(' '),
      };
    });

  const blogItems: PaletteItem[] = posts
    .filter((entry) => entry.data.postType === 'article')
    .map((entry) => ({
      id: `blog-${entry.data.slugKey}`,
      group: 'blog',
      title: entry.data.title,
      subtitle: entry.data.description,
      meta: entry.data.readingTime,
      href: blogPostPath(lang, entry.data.slugKey),
      icon: 'blog',
      keywords: [
        entry.data.slugKey,
        entry.data.readingTime,
        ...entry.data.tags,
        ...entry.data.seoKeywords,
        'blog post article بلاگ مقاله',
      ].join(' '),
    }));

  return [...sectionItems, ...actionItems, ...projectItems, ...datasetItems, ...blogItems];
}
