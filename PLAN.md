# PLAN.md — Master Engineering Blueprint (v2)
**Project:** Mostafa Mohammadi — AI Engineer Portfolio, Technical Blog & Open-Source Datasets Hub  
**Target Hosting:** Shared Hosting (cPanel / DirectAdmin `public_html` — 100% Static Output)  
**Content Management:** Git-based Visual Admin Panel (Pages CMS `.pages.yml` + GitHub Actions auto-deploy to cPanel)  
**Architecture Owner:** Tech Lead  
**Implementer:** OpenCode Coding Agent  

---

## 0. STRICT AGENT EXECUTION PROTOCOL (READ BEFORE EVERY TASK)
1. **SINGLE-PHASE EXECUTION ONLY:** Execute ONLY the exact Phase requested by the user in the current prompt. NEVER start, scaffold, or touch files belonging to future phases.
2. **DO NOT REGRESS COMPLETED PHASES:** Phases 0–3 are DONE and approved. Only make minimal, explicitly requested integrations (e.g., wiring Navbar/Footer links or mounting a new section on `[lang]/index.astro`).
3. **NO UNSOLICITED FEATURES:** Do NOT add contact forms, backend APIs, testimonials sections, databases, or third-party packages not explicitly listed in this document.
4. **ZERO RUNTIME SERVER:** Astro MUST stay in `output: 'static'`. Every route must compile to pure HTML/CSS/JS inside `dist/`.
5. **NO PLACEHOLDER LOREM IPSUM:** Use real data from Section 4 or clean typed placeholders explicitly marked `TODO_USER_LINK` / `TODO_USER_MEDIA` when user assets are pending.
6. **VERIFICATION REQUIRED:** Before reporting a phase as complete, you MUST run `npx astro sync`, `npx astro check`, and `npm run build` and confirm **0 errors**.
7. **CONCISE REPORTING:** End every completed phase by reporting: (a) created/modified/deleted files, (b) command outputs, (c) verification notes. Do NOT start the next phase automatically.

---

## 1. LOCKED TECH STACK
- **Framework:** Astro 5 (`output: 'static'`, strict TypeScript, `<ClientRouter />` View Transitions)
- **Interactive Islands:** React 19 (`@astrojs/react`), `framer-motion`, `lucide-react`
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Content & SEO:** `@astrojs/mdx`, `@astrojs/sitemap`, `@astrojs/rss`, `remark-math`, `rehype-katex`, `katex`, Astro built-in Shiki syntax highlighting
- **Routing & i18n:** Bilingual static routes:
  - `/en/...` (English, `dir="ltr"`, default)
  - `/fa/...` (Persian, `dir="rtl"`)
  - `/` redirects cleanly to `/en/` (honoring saved `lang` preference)

---

## 2. DESIGN SYSTEM & VISUAL IDENTITY
**Aesthetic Goal:** Precision engineering & AI research aesthetic (inspired by Linear, Vercel, Stripe Press). Clean grids, razor-sharp 1px borders, strong typographic hierarchy, high contrast.  
**STRICT ANTI-PATTERNS:**
- NO generic purple-to-blue AI gradients.
- NO cluttered flat walls of 40 uncategorized tool badges.
- NO heavy background particle animations that lag on laptops/mobile.

### Color Tokens (`src/styles/global.css`)
- **Dark Mode (Default — `html.dark`):**
  - `--bg-primary`: `#07090F` | `--bg-surface`: `#0E131F` | `--bg-elevated`: `#141B2D`
  - `--border-subtle`: `rgba(255, 255, 255, 0.08)` | `--border-strong`: `rgba(255, 255, 255, 0.16)`
  - `--text-primary`: `#F1F5F9` | `--text-secondary`: `#94A3B8`
  - `--accent-primary`: `#22D3EE` (Cyan Signal) | `--accent-metric`: `#F59E0B` (Amber Metric / Dataset Badge)
- **Light Mode (`html.light`):**
  - `--bg-primary`: `#F8FAFC` | `--bg-surface`: `#FFFFFF` | `--bg-elevated`: `#F1F5F9`
  - `--border-subtle`: `rgba(15, 23, 42, 0.08)` | `--border-strong`: `rgba(15, 23, 42, 0.16)`
  - `--text-primary`: `#0F172A` | `--text-secondary`: `#475569`
  - `--accent-primary`: `#0284C7` (Deep Technical Sky) | `--accent-metric`: `#D97706` (Deep Amber)

### Typography & RTL Rules
- **English UI:** `Plus Jakarta Sans`
- **Persian UI (`[dir="rtl"]`):** `Vazirmatn` (`letter-spacing: 0` enforced on non-code Persian text)
- **Monospace:** `'JetBrains Mono', 'Vazirmatn', monospace`
- **Math & Code in RTL:** KaTeX display formulas and `<pre>` code blocks MUST always render `dir="ltr"`.

---

## 3. TARGET DIRECTORY STRUCTURE (UPDATED v2)
```text
/
├── PLAN.md
├── .pages.yml                     # [Phase 6] Pages CMS visual admin panel config
├── .github/workflows/
│   └── deploy-cpanel.yml          # [Phase 6] Automated static build & cPanel deploy
├── astro.config.mjs
├── tsconfig.json
├── public/
│   ├── .htaccess                  # Apache config for cPanel/DirectAdmin
│   ├── media/
│   │   ├── hero-flow.mp4          # User's 3D Google Flow video (blob-cached loop)
│   │   ├── projects/              # User-uploaded screenshots/images per project
│   │   └── blog/                  # User-uploaded images for blog & dataset posts
│   └── resume/
│       └── Mostafa_Mohammadi_CV.pdf
└── src/
    ├── content.config.ts          # Zod schemas for `projects` and unified `blog` (articles + datasets)
    ├── content/
    │   ├── projects/              # en/ and fa/ MDX project case studies
    │   └── blog/                  # en/ and fa/ MDX unified articles & open-source datasets
    ├── data/
    │   ├── profile.ts             # Typed loader/interfaces (reads JSON files in Phase 6)
    │   ├── profile.en.json        # [Phase 6] CMS-editable English profile/resume data
    │   └── profile.fa.json        # [Phase 6] CMS-editable Persian profile/resume data
    ├── i18n/
    │   ├── config.ts
    │   └── ui.ts
    ├── layouts/
    │   └── BaseLayout.astro
    ├── styles/
    │   └── global.css
    ├── components/
    │   ├── layout/                # Navbar.tsx, Footer.astro, ThemeToggle.tsx, CommandPalette.tsx
    │   ├── hero/                  # HeroSection.astro, InteractiveFlowStage.tsx, HeroSpotlightBackdrop.tsx, flowState.ts
    │   ├── home/                  # KpiStrip.astro, AboutSection.astro, LayeredStack.tsx, ExperienceTimeline.astro, EducationSection.astro, LatestPostsSection.astro, FeaturedProjectsSection.astro, ContactCards.tsx
    │   ├── blog/                  # BlogFilter.tsx, TableOfContents.astro, BibtexBox.tsx
    │   └── showcase/              # ProjectFilter.tsx, MediaGallery.tsx
    └── pages/
        ├── index.astro
        ├── 404.astro              # [Phase 6]
        ├── rss.xml.ts             # [Phase 4]
        └── [lang]/
            ├── index.astro
            ├── blog/              # [Phase 4] Unified Technical Blog & Open-Source Datasets Hub
            │   ├── index.astro
            │   └── [slug].astro
            └── projects/          # [Phase 5] Projects & Case Studies
                ├── index.astro
                └── [slug].astro
```

---

## 4. SOURCE OF TRUTH: PROFILE & CONTENT DATA
- **Name:** Mostafa Mohammadi
- **Title:** AI Engineer | NLP & Data Science (M.Sc. Audio Engineering & Multimodal AI)
- **Contact & Social Links (Live):**
  - Email: `mostafamohammadi2100@gmail.com`
  - Phone: `+98 915 544 8078` (`tel:+989155448078`)
  - GitHub: `https://github.com/mostafamhmdi`
  - LinkedIn: `https://www.linkedin.com/in/mostafa-mohammadii/`
  - Hugging Face: `https://huggingface.co/mostafamhmdi`
  - Telegram: `https://t.me/Mostafa_mhammadi`
- **Hero KPIs:** `3+ Years` (Production AI & NLP) | `400K+` (Daily Messages · 80% Precision) | `570K` (Curated Persian OCR Images) | `M.Sc.` (Audio AI @ KNTU)
- **Layered Skills (4 Engineering Layers):**
  1. **NLP & LLMs:** Persian NLP, RAG Pipelines, Prompt Engineering, Fine-Tuning, Information Extraction, Semantic Search, Sentence Embeddings (`bge-m3`), NER, Text Classification
  2. **Audio & Multimodal AI:** Speech Processing, Whisper (ASR), VITS (TTS), Wav2Lip & `wav2vec2`, Audio-Visual Modeling
  3. **ML & Deep Learning:** PyTorch, TensorFlow, Hugging Face (Transformers, Datasets), Scikit-learn, Time-Series Forecasting, Custom Loss Functions, Feature Engineering, Clustering
  4. **Data, MLOps & Engineering:** Python, SQL, Docker, FastAPI, Git, Linux, Large-Scale Web Scraping, Flutter
- **Experience:**
  1. **AI Engineer (R&D) — IranDoc** (`12/2025 – Present`, Tehran): Sole AI developer; dual-arm event detection (400K+ msgs/day, 80% precision); fine-tuned Persian `bge-m3` on Hugging Face; X & Telegram bot-detection pipeline.
  2. **Data Scientist — Quera** (`11/2024 – 10/2026`, Tehran): Curriculum & capstone design for "Image Processing" & "Recommender Systems" AI Colleges; national AI competition problems & datasets; Data Analysis bootcamp mentorship.
  3. **Financial Data Scientist — Alphaniroo** (`03/2025 – 05/2025`, Mashhad): Custom loss functions for Deep Learning Forex time-series forecasting aligned with algorithmic trading entry/exit; SOTA quantitative finance papers.
  4. **Data Scientist — Amarpishro** (`07/2022 – 08/2023`, Mashhad): COVID-19 vaccine effectiveness clustering/classification; Astan Quds Razavi procurement optimization via EDA & ML; project-based Python course.
- **Education & Leadership (NO Testimonials):**
  1. **M.Sc. in Artificial Intelligence (Audio Engineering)** — K. N. Toosi University of Technology (`09/2025 – Present`, Tehran)
  2. **B.Sc. in Computer Engineering** — Quchan University of Technology (`09/2020 – 01/2025`, Quchan)
  3. **Secretary, Scientific Association of Computer Engineering** — Quchan University of Technology (`05/2023 – 05/2024`)
- **Projects (Dedicated `/[lang]/projects/[slug]` Case Studies with Uploaded Image Galleries — NO live model API inference):**
  1. Dual-Arm Persian Social Event Detection (IranDoc)
  2. Persian Lip-Sync (Wav2Lip + Frozen Persian `wav2vec2` on `SLPL/AV_Dataset`)
  3. Persian Speech Processing (Fine-tuned Whisper ASR & VITS TTS)
  4. Personal RAG Prototypes (Vector DB + LLM Knowledge Q&A)
  5. AI-Powered Attendance & Emotion Recognition (IoT + Sentiment Dashboard)
  6. Large-Scale Iranian Web Scraping Pipelines (Divar, ZarMovie, MelkIrani, News)
- **Unified Blog & Open-Source Datasets (`/[lang]/blog/[slug]`):**
  - Every dataset/model is published as a rich SEO blog post (`postType: 'dataset'`) with structured download metadata, sample data table, BibTeX citation box, and dual `BlogPosting` + `schema.org/Dataset` JSON-LD for Google Search & Google Dataset Search ranking.
  - Starter entries (5 bilingual posts per language = 10 MDX files):
    - Datasets/Models (`postType: 'dataset'`): `persian-ocr-570k`, `persian-bge-m3-embeddings`, `persian-web-news-corpus`
    - Technical Articles (`postType: 'article'`): `fine-tuning-bge-m3-persian-semantic-search`, `scaling-persian-event-detection-400k-messages`
- **Contact Section:** Interactive Bento Contact Cards ONLY (One-click Email Copy, GitHub, Hugging Face, LinkedIn, Telegram, Phone, Download CV PDF). NO contact form.

---

## 5. PHASED IMPLEMENTATION ROADMAP (UPDATED v2)

### PHASE 0 — Scaffold, Configuration & Design System [DONE]
- Astro 5 static build, Tailwind v4, React 19, MDX, KaTeX, Dark/Light tokens, `/en` & `/fa` routing, `BaseLayout.astro`, `public/.htaccess`.

### PHASE 1 — Data Layer & Content Collections [DONE]
- `src/data/profile.ts`, `src/content.config.ts`, bilingual MDX starter content, RTL typography & mono fallback fixes.

### PHASE 2 (+ 2.5 / 2.6) — Navbar, `⌘K`, Full-Bleed 3D Hero & Smooth Transitions [DONE]
- Floating `Navbar.tsx`, `CommandPalette.tsx`, full-bleed `InteractiveFlowStage.tsx` (mouse tilt/parallax, `HeroSpotlightBackdrop.tsx` 400px radial grid mask, blob-cached loop), unified `KpiStrip.astro`, and `<ClientRouter />` smooth EN ↔ FA transitions with persisted video playback.

### PHASE 3 — Core Home Sections [DONE]
- `AboutSection.astro`, `LayeredStack.tsx`, `ExperienceTimeline.astro`, `EducationSection.astro`, `ContactCards.tsx`, `Footer.astro`, plus blob-cached Hero video loop fix.

### PHASE 4 — Unified SEO-First Blog & Open-Source Datasets Engine [CURRENT]
- **Goal:**
  1. Merge `datasets` into the `blog` collection (`src/content.config.ts`, removing `src/content/datasets/`) with `postType: 'article' | 'dataset'`, `seoKeywords: string[]`, and optional `dataset` metadata (`resourceKind`, `task`, `size`, `format`, `license`, `downloadUrl`, `huggingfaceUrl`, `repoUrl`, `bibtex`, `sampleColumns`, `sampleRows`).
  2. Build `/[lang]/blog/index.astro` + `BlogFilter.tsx`: Type tabs (`All` / `Articles` / `Datasets & Models`, supporting `?type=dataset`), instant search (including `seoKeywords`), tag filter pills, and distinct Amber visual badges + specs for dataset posts.
  3. Build `/[lang]/blog/[slug].astro`: Editorial layout, Sticky `TableOfContents.astro`, automatic Dataset Download & Specs Bento box + Sample Data Table + `BibtexBox.tsx` (for `postType === 'dataset'`), LTR KaTeX math & Shiki code blocks with Copy Code buttons, Next/Prev navigation, and direct language-pair switching via `slugKey`.
  4. Maximum SEO: `hreflang` alternates + `keywords` in `BaseLayout.astro`; inject `BlogPosting` + `BreadcrumbList` JSON-LD on all posts, AND `schema.org/Dataset` JSON-LD (`DataDownload`) on dataset posts; create `src/pages/rss.xml.ts`.
  5. Build `LatestPostsSection.astro` (`05 // WRITING & DATASETS`, shifting Contact to `06 // CONTACT`) on `/[lang]/index.astro`, wire `Blog` into `Navbar.tsx`, and balance `Footer.astro` links.
- **DO NOT:** Build `/projects` routes, Featured Projects Bento Grid, `MediaGallery`, JSON profile migration, `.pages.yml`, or `404.astro`.
- **Verify:** `npx astro sync && npx astro check && npm run build` pass with 0 errors; all 10 blog/dataset static pages + `dist/rss.xml` + `dist/sitemap-index.xml` exist; JSON-LD, BibTeX copy, KaTeX/code LTR in RTL, and filters verified.

### PHASE 5 — Projects Showcase & Case Study Pages
- **Goal:**
  1. Build `FeaturedProjectsSection.astro` (asymmetric Bento Grid on `/[lang]/index.astro` with clean section index ordering).
  2. Build `/[lang]/projects/index.astro` + `ProjectFilter.tsx` (category filter: All, NLP, Audio, Vision, Data).
  3. Build `/[lang]/projects/[slug].astro`: Architecture step timeline, metric cards, GitHub/HuggingFace/Live links, MDX case study body, and `MediaGallery.tsx` (clickable Lightbox for user-uploaded screenshots in `public/media/projects/`).
  4. Update Navbar, Footer, and `CommandPalette` links for `/projects`.
- **DO NOT:** Modify `profile.ts` into JSON or add `.pages.yml` / `404.astro` yet.
- **Verify:** All 12 bilingual project pages statically generated, Lightbox & filters work cleanly in Dark/Light and EN/FA, 0 errors.

### PHASE 6 — Visual Admin Panel (Pages CMS), Polish & cPanel Auto-Deploy
- **Goal:**
  1. Migrate all editable resume/profile content from `src/data/profile.ts` into `src/data/profile.en.json` and `src/data/profile.fa.json` (while keeping `profile.ts` as a strict TypeScript wrapper so zero components break).
  2. Create `.pages.yml` configured for **Pages CMS** (`app.pagescms.org`) allowing the user to visually edit from a browser GUI:
     - English & Persian Profile (Hero, KPIs, About, Layered Skills, Experience items add/edit/delete, Education & Leadership, Contact Links)
     - Blog & Datasets posts (EN & FA) with full dataset download/SEO keyword fields and media upload to `public/media/blog/`
     - Projects (EN & FA) with image gallery upload to `public/media/projects/`
  3. Build custom bilingual-aware `src/pages/404.astro`.
  4. Final audit of `public/.htaccess`, accessibility, responsive spacing (375px/768px/1440px), image lazy loading, and add `.github/workflows/deploy-cpanel.yml` template for automatic build & FTPS/SSH deploy to `public_html` on every push/CMS save.
- **Verify:** Clean `npm run build`, zero broken links, valid `.pages.yml`, `dist/` production-ready for cPanel.