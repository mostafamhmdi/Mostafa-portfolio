import type { Lang } from '../i18n/config';
import profileEn from './profile.en.json';
import profileFa from './profile.fa.json';

export type { Lang };

/** A value localized for both supported site languages. */
export type Localized<T> = Record<Lang, T>;

export interface KpiItem {
  id: string;
  value: string;
  label: Localized<string>;
  detail: Localized<string>;
}

export interface SkillLayer {
  id: string;
  index: string;
  title: Localized<string>;
  description: Localized<string>;
  tools: Localized<string[]>;
}

export interface ExperienceItem {
  id: string;
  index: string;
  role: Localized<string>;
  company: Localized<string>;
  period: Localized<string>;
  isCurrent: boolean;
  location: Localized<string>;
  summary: Localized<string>;
  metricBadge: Localized<string>;
  highlights: Localized<string[]>;
  stack: string[];
}

export interface EducationItem {
  id: string;
  index: string;
  kind: 'degree' | 'leadership';
  degree: Localized<string>;
  institution: Localized<string>;
  period: Localized<string>;
  isCurrent: boolean;
  location: Localized<string>;
  description: Localized<string>;
}

export interface ContactLinks {
  email: string;
  phone: string;
  phoneHref: string;
  cvUrl: string;
  github: string;
  linkedin: string;
  huggingface: string;
  telegram: string;
}

export interface ProfileData {
  name: Localized<string>;
  role: Localized<string>;
  credential: Localized<string>;
  bio: Localized<string[]>;
  kpis: KpiItem[];
  skillLayers: SkillLayer[];
  experience: ExperienceItem[];
  education: EducationItem[];
  contacts: ContactLinks;
}

/* Per-language JSON source shape (profile.en.json / profile.fa.json). */
interface KpiSource {
  id: string;
  value: string;
  label: string;
  detail: string;
}

interface SkillLayerSource {
  id: string;
  index: string;
  title: string;
  description: string;
  tools: string[];
}

interface ExperienceSource {
  id: string;
  index: string;
  role: string;
  company: string;
  period: string;
  isCurrent: boolean;
  location: string;
  summary: string;
  metricBadge: string;
  highlights: string[];
  stack: string[];
}

interface EducationSource {
  id: string;
  index: string;
  kind: 'degree' | 'leadership';
  degree: string;
  institution: string;
  period: string;
  isCurrent: boolean;
  location: string;
  description: string;
}

interface ProfileSource {
  name: string;
  role: string;
  credential: string;
  bio: string[];
  kpis: KpiSource[];
  skillLayers: SkillLayerSource[];
  experience: ExperienceSource[];
  education: EducationSource[];
  contacts: ContactLinks;
}

const en = profileEn as ProfileSource;
const fa = profileFa as ProfileSource;

function pairById<TSource extends { id: string }, TResult>(
  enItems: TSource[],
  faItems: TSource[],
  merge: (enItem: TSource, faItem: TSource) => TResult,
): TResult[] {
  return enItems.map((enItem) => {
    const faItem = faItems.find((item) => item.id === enItem.id) ?? enItem;
    return merge(enItem, faItem);
  });
}

export const contacts: ContactLinks = { ...en.contacts };

const contactsShared: ContactLinks = contacts;

export const profile: ProfileData = {
  name: { en: en.name, fa: fa.name },
  role: { en: en.role, fa: fa.role },
  credential: { en: en.credential, fa: fa.credential },
  bio: { en: en.bio, fa: fa.bio },
  kpis: pairById(en.kpis, fa.kpis, (enItem, faItem) => ({
    id: enItem.id,
    value: enItem.value,
    label: { en: enItem.label, fa: faItem.label },
    detail: { en: enItem.detail, fa: faItem.detail },
  })),
  skillLayers: pairById(en.skillLayers, fa.skillLayers, (enItem, faItem) => ({
    id: enItem.id,
    index: enItem.index,
    title: { en: enItem.title, fa: faItem.title },
    description: { en: enItem.description, fa: faItem.description },
    tools: { en: enItem.tools, fa: faItem.tools },
  })),
  experience: pairById(en.experience, fa.experience, (enItem, faItem) => ({
    id: enItem.id,
    index: enItem.index,
    role: { en: enItem.role, fa: faItem.role },
    company: { en: enItem.company, fa: faItem.company },
    period: { en: enItem.period, fa: faItem.period },
    isCurrent: enItem.isCurrent,
    location: { en: enItem.location, fa: faItem.location },
    summary: { en: enItem.summary, fa: faItem.summary },
    metricBadge: { en: enItem.metricBadge, fa: faItem.metricBadge },
    highlights: { en: enItem.highlights, fa: faItem.highlights },
    stack: enItem.stack,
  })),
  education: pairById(en.education, fa.education, (enItem, faItem) => ({
    id: enItem.id,
    index: enItem.index,
    kind: enItem.kind,
    degree: { en: enItem.degree, fa: faItem.degree },
    institution: { en: enItem.institution, fa: faItem.institution },
    period: { en: enItem.period, fa: faItem.period },
    isCurrent: enItem.isCurrent,
    location: { en: enItem.location, fa: faItem.location },
    description: { en: enItem.description, fa: faItem.description },
  })),
  contacts: contactsShared,
};

export default profile;
