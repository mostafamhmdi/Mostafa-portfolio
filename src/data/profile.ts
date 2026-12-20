import type { Lang } from '../i18n/config';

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
  cvUrl: string;
  /** TODO_USER_LINK: replace with the exact GitHub profile URL. */
  github: string;
  /** TODO_USER_LINK: replace with the exact LinkedIn profile URL. */
  linkedin: string;
  /** TODO_USER_LINK: replace with the exact Hugging Face profile URL. */
  huggingface: string;
  /** TODO_USER_LINK: replace with the exact Telegram profile URL. */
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

export const contacts: ContactLinks = {
  email: 'mostafamohammadi2100@gmail.com',
  phone: '+98 915 544 8078',
  cvUrl: '/resume/Mostafa_Mohammadi_CV.pdf',
  // TODO_USER_LINK: replace with the exact GitHub profile URL.
  github: 'TODO_USER_LINK',
  // TODO_USER_LINK: replace with the exact LinkedIn profile URL.
  linkedin: 'TODO_USER_LINK',
  // TODO_USER_LINK: replace with the exact Hugging Face profile URL.
  huggingface: 'TODO_USER_LINK',
  // TODO_USER_LINK: replace with the exact Telegram profile URL.
  telegram: 'TODO_USER_LINK',
};

export const profile: ProfileData = {
  name: {
    en: 'Mostafa Mohammadi',
    fa: 'مصطفی محمدی',
  },
  role: {
    en: 'AI Engineer | NLP & Data Science',
    fa: 'مهندس هوش مصنوعی | پردازش زبان طبیعی و علم داده',
  },
  credential: {
    en: 'M.Sc. Audio Engineering & Multimodal AI',
    fa: 'کارشناسی ارشد مهندسی صدا و هوش مصنوعی چندوجهی',
  },
  bio: {
    en: [
      'I am an AI engineer focused on production NLP and multimodal systems for Persian. At IranDoc, I design and ship a dual-arm event detection pipeline that processes more than 400,000 social messages per day at 80% precision, and I fine-tuned a Persian bge-m3 sentence-embedding model released on Hugging Face.',
      'Alongside production work, I am pursuing an M.Sc. in Artificial Intelligence (Audio Engineering) at K. N. Toosi University of Technology, researching multimodal foundation models that connect speech and language. I also design AI curricula and mentor data practitioners, and I enjoy turning messy real-world data into curated open datasets and reproducible pipelines.',
    ],
    fa: [
      'من مهندس هوش مصنوعی با تمرکز بر پردازش زبان طبیعی و سیستم‌های چندوجهی در محیط تولید هستم. در ایران‌داک، خط لوله تشخیص رویداد دو شاخه‌ای را طراحی و پیاده‌سازی می‌کنم که روزانه بیش از ۴۰۰٬۰۰۰ پیام اجتماعی را با دقت ۸۰٪ پردازش می‌کند؛ همچنین مدل تعبیه جمله‌ای bge-m3 فارسی را ریزتنظیم و در هاگینگ‌فیس منتشر کرده‌ام.',
      'در کنار کار صنعتی، کارشناسی ارشد هوش مصنوعی (مهندسی صدا) را در دانشگاه صنعتی خواجه نصیرالدین طوسی می‌گذرانم و روی مدل‌های بنیادین چندوجهی که گفتار و زبان را به هم پیوند می‌دهند پژوهش می‌کنم. طراحی برنامه‌های درسی هوش مصنوعی، منتورینگ فعالان حوزه داده و ساخت مجموعه‌داده‌های باز فارسی نیز بخشی از مسیر حرفه‌ای من است.',
    ],
  },
  kpis: [
    {
      id: 'experience',
      value: '3+ Years',
      label: {
        en: 'Production AI & NLP Engineering',
        fa: 'مهندسی هوش مصنوعی و NLP در محیط تولید',
      },
      detail: {
        en: 'End-to-end delivery of production machine learning systems.',
        fa: 'تحویل سرتاسری سیستم‌های یادگیری ماشین در محیط تولید.',
      },
    },
    {
      id: 'volume',
      value: '400K+',
      label: {
        en: 'Daily Messages Processed (80% Precision)',
        fa: 'پیام پردازش‌شده در روز (دقت ۸۰٪)',
      },
      detail: {
        en: 'Dual-arm Persian social event detection at IranDoc.',
        fa: 'تشخیص رویداد اجتماعی فارسی با معماری دو شاخه‌ای در ایران‌داک.',
      },
    },
    {
      id: 'ocr',
      value: '570K',
      label: {
        en: 'Curated Persian OCR Image Dataset',
        fa: 'مجموعه تصاویر OCR فارسی',
      },
      detail: {
        en: 'Character-level dataset with a 91% LeNet accuracy baseline.',
        fa: 'مجموعه داده نویسه‌محور با خط پایه دقت ۹۱٪ برای LeNet.',
      },
    },
    {
      id: 'education',
      value: 'M.Sc.',
      label: {
        en: 'Audio AI & Multimodal Models @ KNTU',
        fa: 'هوش مصنوعی صوتی و مدل‌های چندوجهی در خواجه نصیر',
      },
      detail: {
        en: 'M.Sc. in Artificial Intelligence (Audio Engineering) at K. N. Toosi University of Technology.',
        fa: 'کارشناسی ارشد هوش مصنوعی (مهندسی صدا) در دانشگاه صنعتی خواجه نصیرالدین طوسی.',
      },
    },
  ],
  skillLayers: [
    {
      id: 'nlp-llms',
      index: '01',
      title: {
        en: 'NLP & LLMs',
        fa: 'پردازش زبان طبیعی و مدل‌های زبانی',
      },
      description: {
        en: 'Retrieval, extraction, and fine-tuned language models built for Persian text at production scale.',
        fa: 'بازیابی، استخراج اطلاعات و مدل‌های زبانی ریزتنظیم‌شده برای متن فارسی در مقیاس تولید.',
      },
      tools: {
        en: [
          'Persian NLP',
          'RAG Pipelines',
          'Prompt Engineering',
          'Fine-Tuning',
          'Information Extraction',
          'Semantic Search',
          'Sentence Embeddings (bge-m3)',
          'NER',
          'Text Classification',
        ],
        fa: [
          'پردازش زبان طبیعی فارسی',
          'خطوط لوله RAG',
          'مهندسی پرامپت',
          'ریزتنظیم (Fine-Tuning)',
          'استخراج اطلاعات',
          'جست‌وجوی معنایی',
          'تعبیه جمله‌ای (bge-m3)',
          'شناسایی موجودیت نام‌دار (NER)',
          'طبقه‌بندی متن',
        ],
      },
    },
    {
      id: 'audio-multimodal',
      index: '02',
      title: {
        en: 'Audio & Multimodal AI',
        fa: 'هوش مصنوعی صوتی و چندوجهی',
      },
      description: {
        en: 'Speech recognition, speech synthesis, and audio-visual models bridging language and sound.',
        fa: 'تشخیص گفتار، سنتز گفتار و مدل‌های صوتی-تصویری برای پیوند زبان و صدا.',
      },
      tools: {
        en: [
          'Speech Processing',
          'Whisper (ASR)',
          'VITS (TTS)',
          'Wav2Lip & wav2vec2',
          'Audio-Visual Modeling',
        ],
        fa: [
          'پردازش گفتار',
          'Whisper (ASR)',
          'VITS (TTS)',
          'Wav2Lip و wav2vec2',
          'مدل‌سازی صوتی-تصویری',
        ],
      },
    },
    {
      id: 'ml-deep-learning',
      index: '03',
      title: {
        en: 'ML & Deep Learning',
        fa: 'یادگیری ماشین و یادگیری عمیق',
      },
      description: {
        en: 'Deep learning systems, custom objectives, and classical ML for forecasting and structured data.',
        fa: 'سیستم‌های یادگیری عمیق، توابع هدف سفارشی و یادگیری ماشین کلاسیک برای پیش‌بینی و داده‌های ساخت‌یافته.',
      },
      tools: {
        en: [
          'PyTorch',
          'TensorFlow',
          'Hugging Face (Transformers, Datasets)',
          'Scikit-learn',
          'Time-Series Forecasting',
          'Custom Loss Functions',
          'Feature Engineering',
          'Clustering',
        ],
        fa: [
          'PyTorch',
          'TensorFlow',
          'Hugging Face (Transformers, Datasets)',
          'Scikit-learn',
          'پیش‌بینی سری‌های زمانی',
          'توابع زیان سفارشی',
          'مهندسی ویژگی',
          'خوشه‌بندی',
        ],
      },
    },
    {
      id: 'data-mlops',
      index: '04',
      title: {
        en: 'Data, MLOps & Engineering',
        fa: 'داده، MLOps و مهندسی',
      },
      description: {
        en: 'Reliable data pipelines and deployment tooling that carry models from notebook to production.',
        fa: 'خطوط لوله داده قابل اتکا و ابزارهای استقرار که مدل‌ها را از نوت‌بوک به محیط تولید می‌رسانند.',
      },
      tools: {
        en: [
          'Python',
          'SQL',
          'Docker',
          'FastAPI',
          'Git',
          'Linux',
          'Large-Scale Web Scraping',
          'Flutter',
        ],
        fa: [
          'Python',
          'SQL',
          'Docker',
          'FastAPI',
          'Git',
          'Linux',
          'اسکرپینگ وب در مقیاس بزرگ',
          'Flutter',
        ],
      },
    },
  ],
  experience: [
    {
      id: 'irandoc',
      index: '01',
      role: {
        en: 'AI Engineer (R&D)',
        fa: 'مهندس هوش مصنوعی (تحقیق و توسعه)',
      },
      company: {
        en: 'IranDoc',
        fa: 'ایران‌داک (IranDoc)',
      },
      period: {
        en: '12/2025 – Present',
        fa: '12/2025 – اکنون',
      },
      isCurrent: true,
      location: {
        en: 'Tehran, Iran',
        fa: 'تهران، ایران',
      },
      summary: {
        en: 'Sole AI developer for a national Persian social-event detection platform, turning noisy daily streams into verified event intelligence.',
        fa: 'تنها توسعه‌دهنده هوش مصنوعی سامانه ملی تشخیص رویداد اجتماعی فارسی؛ تبدیل جریان‌های روزانه پرنوفه به رویدادهای تأییدشده.',
      },
      metricBadge: {
        en: '400K+ msgs/day · 80% precision',
        fa: '۴۰۰هزار+ پیام در روز · دقت ۸۰٪',
      },
      highlights: {
        en: [
          'Designed a dual-arm event detection pipeline combining same-day clustering, NER/date extraction, and LLM verification across 400K+ messages per day at 80% precision.',
          'Fine-tuned a Persian bge-m3 sentence-embedding model and published it on Hugging Face.',
          'Built an X and Telegram bot-detection pipeline to separate automated accounts from genuine event signals.',
        ],
        fa: [
          'طراحی خط لوله تشخیص رویداد دو شاخه‌ای با ترکیب خوشه‌بندی هم‌روز، استخراج موجودیت و تاریخ، و تأیید با LLM برای بیش از ۴۰۰٬۰۰۰ پیام در روز با دقت ۸۰٪.',
          'ریزتنظیم مدل تعبیه جمله‌ای bge-m3 فارسی و انتشار آن در هاگینگ‌فیس.',
          'ساخت خط لوله تشخیص ربات در ایکس و تلگرام برای تفکیک حساب‌های خودکار از سیگنال‌های واقعی رویداد.',
        ],
      },
      stack: [
        'Python',
        'Transformers',
        'bge-m3',
        'Hugging Face',
        'LLM Verification',
        'NER',
        'Clustering',
      ],
    },
    {
      id: 'quera',
      index: '02',
      role: {
        en: 'Data Scientist',
        fa: 'دانشمند داده',
      },
      company: {
        en: 'Quera',
        fa: 'کوئرا (Quera)',
      },
      period: {
        en: '11/2024 – 10/2026',
        fa: '11/2024 – 10/2026',
      },
      isCurrent: false,
      location: {
        en: 'Tehran, Iran',
        fa: 'تهران، ایران',
      },
      summary: {
        en: 'Designed AI college curricula, national competition problems, and hands-on data analysis bootcamps.',
        fa: 'طراحی برنامه درسی کالج‌های هوش مصنوعی، مسائل المپیادهای ملی و بوت‌کمپ‌های عملی تحلیل داده.',
      },
      metricBadge: {
        en: '2 AI Colleges',
        fa: '۲ کالج هوش مصنوعی',
      },
      highlights: {
        en: [
          'Designed curriculum and capstone projects for the "Image Processing" and "Recommender Systems" AI Colleges.',
          'Designed national AI competition problems and their accompanying datasets.',
          'Mentored learners through hands-on Data Analysis bootcamps.',
        ],
        fa: [
          'طراحی سرفصل‌ها و پروژه‌های پایانی کالج‌های هوش مصنوعی «پردازش تصویر» و «سیستم‌های توصیه‌گر».',
          'طراحی مسائل المپیاد ملی هوش مصنوعی و مجموعه‌داده‌های همراه آن‌ها.',
          'منتورینگ فراگیران در بوت‌کمپ‌های عملی تحلیل داده.',
        ],
      },
      stack: [
        'Python',
        'Image Processing',
        'Recommender Systems',
        'Curriculum Design',
        'Data Analysis',
      ],
    },
    {
      id: 'alphaniroo',
      index: '03',
      role: {
        en: 'Financial Data Scientist',
        fa: 'دانشمند داده مالی',
      },
      company: {
        en: 'Alphaniroo',
        fa: 'الفانی‌رو (Alphaniroo)',
      },
      period: {
        en: '03/2025 – 05/2025',
        fa: '03/2025 – 05/2025',
      },
      isCurrent: false,
      location: {
        en: 'Mashhad, Iran',
        fa: 'مشهد، ایران',
      },
      summary: {
        en: 'Researched and implemented deep learning forecasting models for Forex time series aligned with algorithmic trading entry and exit points.',
        fa: 'پژوهش و پیاده‌سازی مدل‌های یادگیری عمیق برای پیش‌بینی سری‌های زمانی فارکس، هم‌راستا با نقاط ورود و خروج معاملات الگوریتمی.',
      },
      metricBadge: {
        en: 'Custom loss · Forex forecasting',
        fa: 'زیان سفارشی · پیش‌بینی فارکس',
      },
      highlights: {
        en: [
          'Developed custom loss functions for deep learning Forex time-series forecasting aligned with algorithmic trading entry and exit points.',
          'Implemented state-of-the-art quantitative finance research papers in experimental forecasting pipelines.',
        ],
        fa: [
          'توسعه توابع زیان سفارشی برای پیش‌بینی سری‌های زمانی فارکس با یادگیری عمیق، هم‌راستا با نقاط ورود و خروج معاملات الگوریتمی.',
          'پیاده‌سازی مقالات روز حوزه مالی کمی در خطوط لوله آزمایشی پیش‌بینی.',
        ],
      },
      stack: [
        'Python',
        'PyTorch',
        'Time-Series Forecasting',
        'Custom Loss Functions',
        'Quantitative Finance',
      ],
    },
    {
      id: 'amarpishro',
      index: '04',
      role: {
        en: 'Data Scientist',
        fa: 'دانشمند داده',
      },
      company: {
        en: 'Amarpishro',
        fa: 'آمارپیشرو (Amarpishro)',
      },
      period: {
        en: '07/2022 – 08/2023',
        fa: '07/2022 – 08/2023',
      },
      isCurrent: false,
      location: {
        en: 'Mashhad, Iran',
        fa: 'مشهد، ایران',
      },
      summary: {
        en: 'Applied clustering, classification, and exploratory analysis to public-health and procurement problems while designing project-based Python courses.',
        fa: 'کاربرد خوشه‌بندی، طبقه‌بندی و تحلیل اکتشافی در مسائل سلامت عمومی و تدارکات، همراه با طراحی دوره‌های پروژه‌محور پایتون.',
      },
      metricBadge: {
        en: 'Health & procurement ML',
        fa: 'یادگیری ماشین سلامت و تدارکات',
      },
      highlights: {
        en: [
          'Modeled COVID-19 vaccine effectiveness using clustering and classification techniques.',
          'Automated the Astan Quds Razavi procurement workflow through exploratory data analysis and machine learning.',
          'Designed project-based Python curricula for practical data science training.',
        ],
        fa: [
          'مدل‌سازی اثربخشی واکسن کووید-۱۹ با روش‌های خوشه‌بندی و طبقه‌بندی.',
          'خودکارسازی گردش کار تدارکات آستان قدس رضوی با تحلیل اکتشافی داده و یادگیری ماشین.',
          'طراحی برنامه‌های درسی پروژه‌محور پایتون برای آموزش عملی علم داده.',
        ],
      },
      stack: [
        'Python',
        'Scikit-learn',
        'Clustering',
        'Classification',
        'EDA',
      ],
    },
  ],
  education: [
    {
      id: 'msc-kntu',
      index: '01',
      kind: 'degree',
      degree: {
        en: 'M.Sc. in Artificial Intelligence (Audio Engineering)',
        fa: 'کارشناسی ارشد هوش مصنوعی (مهندسی صدا)',
      },
      institution: {
        en: 'K. N. Toosi University of Technology',
        fa: 'دانشگاه صنعتی خواجه نصیرالدین طوسی',
      },
      period: {
        en: '09/2025 – Present',
        fa: '09/2025 – اکنون',
      },
      isCurrent: true,
      location: {
        en: 'Tehran, Iran',
        fa: 'تهران، ایران',
      },
      description: {
        en: 'Focused on multimodal foundation models that bridge language and audio representation.',
        fa: 'تمرکز بر مدل‌های بنیادین چندوجهی که بازنمایی زبان و صدا را به هم پیوند می‌دهند.',
      },
    },
    {
      id: 'bsc-quchan',
      index: '02',
      kind: 'degree',
      degree: {
        en: 'B.Sc. in Computer Engineering',
        fa: 'کارشناسی مهندسی کامپیوتر',
      },
      institution: {
        en: 'Quchan University of Technology',
        fa: 'دانشگاه صنعتی قوچان',
      },
      period: {
        en: '09/2020 – 01/2025',
        fa: '09/2020 – 01/2025',
      },
      isCurrent: false,
      location: {
        en: 'Quchan, Iran',
        fa: 'قوچان، ایران',
      },
      description: {
        en: 'Undergraduate foundation in computer engineering, algorithms, and applied machine learning.',
        fa: 'پایه کارشناسی در مهندسی کامپیوتر، الگوریتم‌ها و یادگیری ماشین کاربردی.',
      },
    },
    {
      id: 'ce-association-secretary',
      index: '03',
      kind: 'leadership',
      degree: {
        en: 'Secretary, Scientific Association of Computer Engineering',
        fa: 'دبیر انجمن علمی مهندسی کامپیوتر',
      },
      institution: {
        en: 'Quchan University of Technology',
        fa: 'دانشگاه صنعتی قوچان',
      },
      period: {
        en: '05/2023 – 05/2024',
        fa: '05/2023 – 05/2024',
      },
      isCurrent: false,
      location: {
        en: 'Quchan, Iran',
        fa: 'قوچان، ایران',
      },
      description: {
        en: 'Organized technical workshops, academic events, seminars, and student-faculty initiatives.',
        fa: 'برگزاری کارگاه‌های فنی، رویدادهای دانشگاهی، سمینارها و برنامه‌های مشترک دانشجویان و اساتید.',
      },
    },
  ],
  contacts,
};

export default profile;
