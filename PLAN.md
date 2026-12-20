# PLAN.md — Master Engineering Blueprint
**Project:** Mostafa Mohammadi — AI Engineer Portfolio, Open-Source Datasets Hub & Technical Blog  
**Target Hosting:** Shared Hosting (cPanel / DirectAdmin `public_html` — 100% Static Output)  
**Architecture Owner:** Tech Lead  
**Implementer:** OpenCode Coding Agent  

---

## 0. STRICT AGENT EXECUTION PROTOCOL (READ BEFORE EVERY TASK)
1. **SINGLE-PHASE EXECUTION ONLY:** Execute ONLY the exact Phase requested by the user in the current prompt. NEVER start, scaffold, or touch files belonging to future phases.
2. **NO UNSOLICITED FEATURES:** Do NOT add contact forms, backend APIs, testimonials sections, databases, CMS backends, or third-party packages not explicitly listed in this document.
3. **ZERO RUNTIME SERVER:** Astro MUST stay in `output: 'static'`. Every route must compile to pure HTML/CSS/JS inside `dist/`.
4. **NO PLACEHOLDER LOREM IPSUM:** Use real data from Section 4 or clean typed placeholders explicitly marked `TODO_USER_LINK` / `TODO_USER_MEDIA` when user assets are pending.
5. **VERIFICATION REQUIRED:** Before reporting a phase as complete, you MUST run `npm run build` and `npx astro check` (or `npx tsc --noEmit`) and confirm **0 errors**.
6. **CONCISE REPORTING:** End every completed phase by reporting: (a) created/modified files, (b) build check result, (c) any issues encountered. Do NOT suggest moving to the next phase automatically.

---

## 1. LOCKED TECH STACK
- **Framework:** Astro 5 (`output: 'static'`, strict TypeScript)
- **Interactive Islands:** React 19 (`@astrojs/react`), `framer-motion`, `lucide-react`
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Content & SEO:** `@astrojs/mdx`, `@astrojs/sitemap`, `@astrojs/rss`, `remark-math`, `rehype-katex`, `katex`, Astro built-in Shiki syntax highlighting
- **Routing & i18n:** Bilingual static routes:
  - `/en/...` (English, `dir="ltr"`, default)
  - `/fa/...` (Persian, `dir="rtl"`)
  - `/` redirects cleanly to `/en/` (or saved preference)

---

## 2. DESIGN SYSTEM & VISUAL IDENTITY
**Aesthetic Goal:** Precision engineering & AI research aesthetic (inspired by Linear, Vercel, Stripe Press). Clean grids, razor-sharp 1px borders, strong typographic hierarchy, high contrast.  
**STRICT ANTI-PATTERNS:**
- NO generic purple-to-blue AI gradients.
- NO cluttered flat walls of 40 uncategorized tool badges.
- NO heavy background particle animations that lag on laptops/mobile.

### Color Tokens (CSS Custom Properties in `src/styles/global.css`)
- **Dark Mode (Default — `html.dark`):**
  - `--bg-primary`: `#07090F`
  - `--bg-surface`: `#0E131F`
  - `--bg-elevated`: `#141B2D`
  - `--border-subtle`: `rgba(255, 255, 255, 0.08)`
  - `--border-strong`: `rgba(255, 255, 255, 0.16)`
  - `--text-primary`: `#F1F5F9`
  - `--text-secondary`: `#94A3B8`
  - `--accent-primary`: `#22D3EE` (Cyan Signal)
  - `--accent-metric`: `#F59E0B` (Amber Metric)
- **Light Mode (`html.light`):**
  - `--bg-primary`: `#F8FAFC`
  - `--bg-surface`: `#FFFFFF`
  - `--bg-elevated`: `#F1F5F9`
  - `--border-subtle`: `rgba(15, 23, 42, 0.08)`
  - `--border-strong`: `rgba(15, 23, 42, 0.16)`
  - `--text-primary`: `#0F172A`
  - `--text-secondary`: `#475569`
  - `--accent-primary`: `#0284C7` (Deep Technical Sky)
  - `--accent-metric`: `#D97706` (Deep Amber)

### Typography
- **English UI:** `Plus Jakarta Sans`
- **Persian UI (`[dir="rtl"]`):** `Vazirmatn`
- **Monospace (Metrics, Model Names, Code, Dates):** `JetBrains Mono`
- **Theme Persistence:** Inline `<script is:inline>` in `<head>` reading `localStorage.getItem('theme')` (default `dark`) to prevent FOUC.

---

## 3. TARGET DIRECTORY STRUCTURE
```text
/
├── PLAN.md
├── astro.config.mjs
├── tsconfig.json
├── public/
│   ├── .htaccess                  # Apache config for cPanel/DirectAdmin
│   ├── media/
│   │   ├── hero-flow.mp4          # User's 3D Google Flow video (fallback placeholder until added)
│   │   ├── hero-flow.webm         # Optional compressed webm
│   │   └── projects/              # User-uploaded screenshots/images per project
│   └── resume/
│       └── Mostafa_Mohammadi_CV.pdf
└── src/
    ├── content.config.ts          # Zod schemas for projects, datasets, blog
    ├── content/
    │   ├── projects/              # en/ and fa/ MDX project case studies
    │   ├── datasets/              # en/ and fa/ MDX open-source datasets & models
    │   └── blog/                  # en/ and fa/ MDX technical articles
    ├── data/
    │   └── profile.ts             # Structured profile, KPIs, skills, experience, education, contacts
    ├── i18n/
    │   ├── config.ts
    │   └── ui.ts
    ├── layouts/
    │   └── BaseLayout.astro
    ├── styles/
    │   └── global.css
    ├── components/
    │   ├── layout/                # Navbar.tsx, Footer.astro, ThemeToggle.tsx, CommandPalette.tsx
    │   ├── hero/                  # HeroSection.astro, InteractiveFlowStage.tsx
    │   ├── home/                  # KpiStrip.astro, AboutSection.astro, LayeredStack.tsx, ExperienceTimeline.astro, EducationSection.astro, ContactCards.tsx
    │   ├── showcase/              # ProjectGrid.tsx, DatasetGrid.tsx, MediaGallery.tsx, BibtexBox.tsx
    │   └── blog/                  # BlogFilter.tsx, TableOfContents.astro
    └── pages/
        ├── index.astro
        ├── 404.astro
        ├── rss.xml.ts
        └── [lang]/
            ├── index.astro
            ├── projects/
            │   ├── index.astro
            │   └── [slug].astro
            ├── datasets/
            │   ├── index.astro
            │   └── [slug].astro
            └── blog/
                ├── index.astro
                └── [slug].astro
```

---

## 4. SOURCE OF TRUTH: PROFILE & CONTENT DATA
- **Name:** Mostafa Mohammadi
- **Title:** AI Engineer | NLP & Data Science (M.Sc. Audio Engineering & Multimodal AI)
- **Email:** `mostafamohammadi2100@gmail.com`
- **Phone:** `+98 915 544 8078`
- **Links:** GitHub, LinkedIn, Hugging Face, Telegram (use `TODO_USER_LINK` placeholders in `profile.ts` until user supplies exact URLs)
- **Hero KPI Metrics:**
  1. `3+ Years` — Production AI & NLP Engineering
  2. `400K+` — Daily Messages Processed (80% Precision)
  3. `570K` — Curated Persian OCR Image Dataset
  4. `M.Sc.` — Audio AI & Multimodal Models @ KNTU
- **Layered Skills (4 Engineering Layers — NOT a flat wall):**
  1. **NLP & LLMs:** Persian NLP, RAG Pipelines, Prompt Engineering, Fine-Tuning, Information Extraction, Semantic Search, Sentence Embeddings (`bge-m3`), NER, Text Classification
  2. **Audio & Multimodal AI:** Speech Processing, Whisper (ASR), VITS (TTS), Wav2Lip & `wav2vec2`, Audio-Visual Modeling
  3. **ML & Deep Learning:** PyTorch, TensorFlow, Hugging Face (Transformers, Datasets), Scikit-learn, Time-Series Forecasting, Custom Loss Functions, Feature Engineering, Clustering
  4. **Data, MLOps & Engineering:** Python, SQL, Docker, FastAPI, Git, Linux, Large-Scale Web Scraping, Flutter
- **Experience (Chronological):**
  1. **AI Engineer (R&D) — IranDoc** (`12/2025 – Present`, Tehran, Iran): Sole AI developer; dual-arm event detection (same-day clustering + NER/date extraction + LLM verification, 400K+ msgs/day, 80% precision); fine-tuned Persian `bge-m3` on Hugging Face; X & Telegram bot-detection pipeline.
  2. **Data Scientist — Quera** (`11/2024 – 10/2026`, Tehran, Iran): Curriculum & capstone design for "Image Processing" and "Recommender Systems" AI Colleges; designed national AI competition problems & datasets; mentored Data Analysis bootcamps.
  3. **Financial Data Scientist — Alphaniroo** (`03/2025 – 05/2025`, Mashhad, Iran): Custom loss functions for Deep Learning Forex time-series forecasting aligned with algorithmic trading entry/exit; implemented SOTA quantitative finance papers.
  4. **Data Scientist — Amarpishro** (`07/2022 – 08/2023`, Mashhad, Iran): COVID-19 vaccine effectiveness clustering/classification; automated Astan Quds Razavi procurement workflow via EDA & ML; project-based Python course design.
- **Education & Academic Life (REPLACES Testimonials):**
  1. **M.Sc. in Artificial Intelligence (Audio Engineering)** — K. N. Toosi University of Technology (`09/2025 – Present`, Tehran). Focus: Multimodal foundation models bridging language and audio representation.
  2. **B.Sc. in Computer Engineering** — Quchan University of Technology (`09/2020 – 01/2025`, Quchan).
  3. **Secretary, Scientific Association of Computer Engineering** — Quchan University of Technology (`05/2023 – 05/2024`). Organized technical workshops, academic events, seminars, and student-faculty initiatives.
- **Projects (Dedicated `/projects/[slug]` pages with uploaded image galleries — NO live model API inference):**
  1. Dual-Arm Persian Social Event Detection (IranDoc)
  2. Persian Lip-Sync (Wav2Lip + Frozen Persian `wav2vec2` on `SLPL/AV_Dataset`)
  3. Persian Speech Processing (Fine-tuned Whisper ASR & VITS TTS)
  4. Personal RAG Prototypes (Vector DB + LLM Knowledge Q&A)
  5. AI-Powered Attendance & Emotion Recognition (IoT + Sentiment Dashboard)
  6. Large-Scale Iranian Web Scraping Pipelines (Divar, ZarMovie, MelkIrani, News)
- **Open-Source Datasets & Models (Dedicated `/datasets/[slug]` pages with schema.org `Dataset` JSON-LD & BibTeX copy):**
  1. Persian Character OCR Dataset (570,000 images + LeNet 91% accuracy baseline)
  2. Persian Fine-Tuned `bge-m3` Embedding Model (Hugging Face semantic similarity)
  3. Curated Persian Web & News Datasets
- **Contact Section:** Direct interactive contact cards ONLY (One-click Email Copy, GitHub, LinkedIn, Hugging Face, Telegram, Download CV PDF). NO contact form.

---

## 5. PHASED IMPLEMENTATION ROADMAP

### PHASE 0 — Scaffold, Configuration & Design System
- **Goal:** Initialize Astro 5 static project, Tailwind v4, React, MDX, KaTeX, fonts, Dark/Light theme system, i18n routing helper, `BaseLayout.astro`, `public/.htaccess`, and a minimal verification page at `/en` and `/fa`.
- **DO NOT:** Create profile data, content collections, hero video canvas, navbar, or full sections.
- **Verify:** `npm run build` succeeds with 0 errors; `dist/` contains static HTML + `.htaccess`; Dark/Light toggle and `/en` ↔ `/fa` RTL switching work cleanly.

### PHASE 1 — Data Layer & Content Collections
- **Goal:** Create `src/data/profile.ts` (full bilingual EN/FA resume data) and `src/content.config.ts` with strict Zod schemas for `projects`, `datasets`, and `blog`. Add starter MDX entries in both `en` and `fa` for all projects, datasets, and 2 sample technical blog posts (one demonstrating KaTeX math + Python code block).
- **DO NOT:** Build UI components or page layouts yet.
- **Verify:** `npx astro sync && npm run build` passes with 0 schema/TypeScript errors.

### PHASE 2 — Floating Navbar, Command Palette (`⌘K`) & Hero 3D Canvas Stage
- **Goal:** Build:
  1. `Navbar.tsx`: Floating glassmorphic bar, active section highlight, Language switch (`/en` ↔ `/fa`), Theme toggle, `⌘K` trigger button, mobile drawer.
  2. `CommandPalette.tsx`: Keyboard-accessible (`Ctrl+K` / `Cmd+K`) quick navigation to sections, projects, datasets, blog posts, theme toggle, language switch, and one-click email copy.
  3. `InteractiveFlowStage.tsx`: Full-bleed `<canvas>` stage inside Hero that renders `/media/hero-flow.mp4` (with graceful stylized geometric/waveform canvas fallback when video file is missing), smooth mouse parallax, theme-adaptive spotlight mask, subtle signal grid overlay, and `IntersectionObserver` auto-pause when off-screen.
  4. `HeroSection.astro` + `KpiStrip.astro`: Wire into `/[lang]/index.astro`.
- **DO NOT:** Build About, Skills, Experience, Education, Projects, Datasets, or Blog pages yet.
- **Verify:** Smooth 60fps canvas rendering, graceful fallback if `hero-flow.mp4` is absent, responsive on mobile/desktop, `npm run build` passes.

### PHASE 3 — Core Home Sections (About, Layered Stack, Experience, Education, Contact)
- **Goal:** Build and integrate into `/[lang]/index.astro`:
  1. `AboutSection.astro`: Concise technical narrative + CV download button.
  2. `LayeredStack.tsx`: 4 interactive engineering layer cards with subtle cursor spotlight hover border.
  3. `ExperienceTimeline.astro`: Numbered vertical timeline (`01 — 04`) with `Present` indicator, metric badges, bullet impacts, and tech tags.
  4. `EducationSection.astro`: Dedicated university showcase for K. N. Toosi University of Technology (M.Sc.), Quchan University of Technology (B.Sc.), and Scientific Association leadership.
  5. `ContactCards.tsx` + `Footer.astro`: Direct cards with one-click email copy toast + social/HF links + CV download.
- **DO NOT:** Build detail pages for projects/datasets/blog yet.
- **Verify:** Visual polish in Dark & Light modes, both LTR (`/en`) and RTL (`/fa`), `npm run build` passes.

### PHASE 4 — Projects Showcase & Open-Source Datasets Hub
- **Goal:**
  1. Home preview sections (`Featured Projects` Bento Grid + `Open-Source Datasets & Models` strip).
  2. `/[lang]/projects/index.astro` (category filter: All, NLP, Audio, Vision, Data) & `/[lang]/projects/[slug].astro` (architecture summary, challenges/results, GitHub/HF links, `MediaGallery.tsx` with clickable Lightbox for uploaded screenshots).
  3. `/[lang]/datasets/index.astro` & `/[lang]/datasets/[slug].astro` (metadata card: size/license/format/task, sample data table, `BibtexBox.tsx` with one-click copy, and `schema.org/Dataset` JSON-LD script in `<head>`).
- **DO NOT:** Build blog archive/article pages yet.
- **Verify:** All project and dataset slugs statically generate cleanly; Lightbox and BibTeX copy work; JSON-LD valid; `npm run build` passes.

### PHASE 5 — SEO-First Technical Blog Engine
- **Goal:**
  1. Home `Latest Blog Posts` section (3 most recent).
  2. `/[lang]/blog/index.astro`: Client-side instant search + tag filtering.
  3. `/[lang]/blog/[slug].astro`: Editorial reading layout, auto-generated Sticky `TableOfContents.astro`, reading time estimate, KaTeX math rendering, Shiki syntax highlighting with copy-code button, `schema.org/BlogPosting` JSON-LD, OpenGraph tags, canonical URLs, and next/prev post links.
  4. `src/pages/rss.xml.ts` and verified `@astrojs/sitemap` generation.
- **DO NOT:** Change design tokens or break existing home sections.
- **Verify:** Math equations render cleanly, RTL Persian blog posts with inline English/code look crisp, `dist/rss.xml` and `dist/sitemap-index.xml` exist, `npm run build` passes.

### PHASE 6 — Production Polish, Performance & cPanel Deployment Readiness
- **Goal:**
  1. Finalize `public/.htaccess` (HTTPS redirect comments, Gzip/Brotli, immutable cache for `_astro/*`, clean 404 routing to `/404.html`).
  2. Build custom `src/pages/404.astro`.
  3. Audit accessibility (contrast, ARIA labels, keyboard navigation), responsive spacing on 375px/768px/1440px, and image `loading="lazy"`.
  4. Add optional `.github/workflows/deploy-cpanel.yml` template (disabled/commented FTP/SSH deploy workflow ready for user secrets).
- **Verify:** Clean `npm run build`, zero broken internal links, `dist/` verified ready for `public_html`.