# Phase 01: Foundation & Skeleton — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bootstrap the Promptyard Astro project with locked visual identity, layout components, data-layer type schemas, and Cloudflare Pages deploy config — producing a buildable + deployable empty site ready to host tool pages in subsequent phases.

**Architecture:** Standalone Astro 5 + Tailwind 4 + React 19 island project mirroring the user's existing game-tracker-template structure. Visual identity (cream/navy blueprint palette + Fraunces/Inter/JetBrains Mono typography) is locked in `src/styles/global.css` via Tailwind 4 `@theme` blocks. Data layer (`src/data/*.ts`) declares TypeScript schemas only — no records yet — so future plans can populate them without schema churn.

**Tech Stack:** Astro 5, Tailwind 4 (`@theme` blocks + `color-mix(in oklab)`), React 19 islands, TypeScript strict, Cloudflare Pages, GitHub Actions deploy.

---

## File Structure

This phase creates the following files (all paths relative to `/Users/litong/Javis/promptyard/`):

```
package.json
package-lock.json (auto)
tsconfig.json
astro.config.mjs
.gitignore
.nvmrc
.npmrc
.editorconfig

public/
  favicon.svg              # placeholder navy-on-cream square (replaced in Phase 2)
  og-default.svg           # placeholder 1200×630 brand card
  robots.txt
  _headers                 # CF Pages security + cache headers
  _redirects               # 301 canonical redirects (empty for now)

src/
  consts.ts                # SITE_URL, SITE_NAME, NAV_ITEMS, feature flags
  env.d.ts                 # Astro env types
  styles/
    global.css             # palette + typography + motif tokens via Tailwind @theme
  layouts/
    BaseLayout.astro
  components/
    BaseHead.astro
    Header.astro
    Footer.astro
  data/
    categories.ts          # AI + utility category metadata (types + 9 entries)
    tools.ts               # tool registry type only (no entries yet)
    models.ts              # LLM model schema only (no entries yet)
    providers.ts           # provider schema only (no entries yet)
    compare-pairs.ts       # compare page schema only (no entries yet)
  pages/
    index.astro            # placeholder homepage
    about.astro
    privacy.astro
    terms.astro
    404.astro
    rss.xml.ts

.github/
  workflows/
    deploy.yml             # CF Pages auto-deploy
    maintenance-reminder.yml  # monthly LAST_REVIEWED bump issue
```

**Responsibilities:**
- `consts.ts`: site identity, single source of truth for SEO + feature flags.
- `global.css`: visual tokens via `@theme`. Palette tokens are `--color-paper-*`, `--color-ink-*`, `--color-accent-cyan-*`, `--color-signal-red-*`. Type tokens are `--font-display/-sans/-mono`. Motif (micro-grid) is implemented as a CSS background-image SVG `<pattern>`.
- `BaseHead.astro`: canonical, OG, Twitter, JSON-LD WebSite, Google Fonts preconnect, theme-color.
- `BaseLayout.astro`: html shell + Header + main slot + Footer. No CookieBanner (we don't ship AdSense).
- `Header.astro`: sticky nav with NAV_ITEMS from consts.
- `Footer.astro`: LAST_REVIEWED aggregation pattern (oldest date wins) + site links + trademarks line.
- `data/categories.ts`: 9 categories enumerated with descriptions (pre-populated in this phase since later tools reference them).
- `data/{tools,models,providers,compare-pairs}.ts`: TypeScript types and empty arrays only — populated by Phase 2+.
- `pages/index.astro`: placeholder grid showing the 9 categories with "Tools coming soon" markers.
- Compliance pages: standard about/privacy/terms/404 templates.

---

## Tasks

### Task 1: Initialize package + dotfiles

**Files:**
- Create: `package.json`
- Create: `.gitignore`
- Create: `.nvmrc`
- Create: `.npmrc`
- Create: `.editorconfig`

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "promptyard",
  "description": "AI-era dev utilities. Static, fast, no signup.",
  "type": "module",
  "version": "0.0.1",
  "private": true,
  "scripts": {
    "dev": "astro dev",
    "start": "astro dev",
    "build": "astro check && astro build",
    "preview": "astro preview",
    "astro": "astro",
    "check": "astro check",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@astrojs/check": "^0.9.4",
    "@astrojs/mdx": "^4.0.3",
    "@astrojs/react": "^4.1.2",
    "@astrojs/sitemap": "^3.2.1",
    "@tailwindcss/vite": "^4.0.0",
    "astro": "^5.1.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "tailwindcss": "^4.0.0",
    "typescript": "^5.7.2"
  },
  "devDependencies": {
    "@types/react": "^19.0.2",
    "@types/react-dom": "^19.0.2"
  }
}
```

- [ ] **Step 2: Create `.gitignore`**

```
node_modules/
dist/
.astro/
.wrangler/
.env
.env.local
.DS_Store
*.log
```

- [ ] **Step 3: Create `.nvmrc`**

```
22
```

- [ ] **Step 4: Create `.npmrc`**

```
save-exact=true
```

- [ ] **Step 5: Create `.editorconfig`**

```
root = true

[*]
indent_style = space
indent_size = 2
end_of_line = lf
charset = utf-8
trim_trailing_whitespace = true
insert_final_newline = true

[*.md]
trim_trailing_whitespace = false
```

- [ ] **Step 6: Install dependencies**

Run from `/Users/litong/Javis/promptyard/`:

```bash
npm install
```

Expected: `node_modules/` created, `package-lock.json` created. No errors.

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json .gitignore .nvmrc .npmrc .editorconfig
git commit -m "chore: initialize promptyard package + tooling dotfiles"
```

---

### Task 2: Configure Astro + TypeScript

**Files:**
- Create: `astro.config.mjs`
- Create: `tsconfig.json`
- Create: `src/env.d.ts`

- [ ] **Step 1: Create `astro.config.mjs`**

```js
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { SITE_URL } from './src/consts.ts';

export default defineConfig({
  site: SITE_URL,
  integrations: [react(), mdx(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
  build: {
    inlineStylesheets: 'auto',
  },
  compressHTML: true,
  prefetch: {
    defaultStrategy: 'viewport',
  },
});
```

- [ ] **Step 2: Create `tsconfig.json`**

```json
{
  "extends": "astro/tsconfigs/strict",
  "include": [".astro/types.d.ts", "**/*"],
  "exclude": ["dist"],
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "react",
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    },
    "verbatimModuleSyntax": false
  }
}
```

- [ ] **Step 3: Create `src/env.d.ts`**

```ts
/// <reference path="../.astro/types.d.ts" />
```

- [ ] **Step 4: Verify Astro recognises the config (build will still fail until consts.ts exists)**

Run:

```bash
npx astro --version
```

Expected: prints Astro version (e.g., `5.x.y`). No "config not found" error.

- [ ] **Step 5: Commit**

```bash
git add astro.config.mjs tsconfig.json src/env.d.ts
git commit -m "chore: add astro + typescript config"
```

---

### Task 3: Create site identity (consts.ts)

**Files:**
- Create: `src/consts.ts`

- [ ] **Step 1: Create `src/consts.ts`**

```ts
// Single source of truth for site identity.
// All meta tags, sitemap, OG, and canonical links pull from here.

export const SITE_URL = 'https://promptyard.dev';
export const SITE_NAME = 'Promptyard';
export const SITE_TAGLINE = 'AI-era dev utilities. Static, fast, no signup.';
export const SITE_DESCRIPTION =
  'Static, browser-only dev utilities for engineers building with LLM APIs. Token counters, cost calculators, schema converters, MCP tooling. No signup, no telemetry, no backend.';
export const SITE_LOCALE = 'en_US';
export const SITE_TWITTER = '';
export const SITE_AUTHOR = 'Promptyard';

// Brand voice direction used by AI-assisted content generation.
export const BRAND_VOICE =
  'Senior LLM-integration engineer. Concise, factual. No "supercharge your AI workflow" marketing tone. Errs toward technical accuracy over warmth.';

// Snapshot of site state — bump when major content waves ship.
export const SNAPSHOT_DATE = '2026-05-10';

// Feature flags — leave empty until eligible.
// Promptyard does NOT ship AdSense (audience is adblock-heavy). Carbon Ads slot is feature-flagged for Phase 2 enable.
export const ADSENSE_CLIENT = '';
export const CARBON_PLACEMENT = '';
export const CARBON_SERVE = '';
export const PLAUSIBLE_DOMAIN = '';

// Contact email surfaced in /privacy, /terms, AdSense application.
// Cloudflare Email Routing forwards this to a real inbox.
export const CONTACT_EMAIL = 'hello@promptyard.dev';

// Top nav. Each item has an href, label, and short hint surfaced in mobile menu.
// Order matters — first 5 show on desktop nav, full list shows in mobile menu.
export const NAV_ITEMS: { href: string; label: string; hint?: string }[] = [
  { href: '/tokens/', label: 'Tokens', hint: 'Counters, viz, RAG chunking' },
  { href: '/cost/', label: 'Cost', hint: 'Pricing + capability matrix' },
  { href: '/schema/', label: 'Schema', hint: 'JSON Schema → tool calling' },
  { href: '/prompt/', label: 'Prompt', hint: 'Builders, analyzers, diff' },
  { href: '/mcp/', label: 'MCP', hint: 'Server config + tool validator' },
  { href: '/json/', label: 'JSON', hint: 'Format, JSONPath, YAML/CSV' },
];
```

- [ ] **Step 2: Verify TypeScript compiles the new file**

Run:

```bash
npx tsc --noEmit
```

Expected: no errors. (Astro + TS strict will complain later about missing pages, but `consts.ts` itself should be clean.)

- [ ] **Step 3: Commit**

```bash
git add src/consts.ts
git commit -m "feat: add site identity (consts)"
```

---

### Task 4: Visual tokens — palette, typography, motif

**Files:**
- Create: `src/styles/global.css`

- [ ] **Step 1: Create `src/styles/global.css`**

```css
@import 'tailwindcss';

/*
  Promptyard palette — sampled from technical drawing / blueprint references.
  Distinct from prior projects (no yellow/amber/jade/cinnabar).
  See DESIGN.md → Visual identity for the full sampling rationale.
*/

@theme {
  /* Typography registered as design tokens — generates `font-display`,
     `font-sans`, `font-mono` Tailwind utilities. */
  --font-display: 'Fraunces', 'Source Serif Pro', Georgia, serif;
  --font-sans:    'Inter', ui-sans-serif, system-ui, sans-serif;
  --font-mono:    'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;

  /* Paper scale — cream blueprint paper from lightest to deepest. */
  --color-paper-50:  #FAF7F0;
  --color-paper-100: #F5F1E8;
  --color-paper-200: #E8E2D2;
  --color-paper-300: #D5CDB6;
  --color-paper-400: #A39A82;

  /* Ink scale — navy text + headline contrast. */
  --color-ink-300:   #5B6B7D;
  --color-ink-500:   #1F3A6B;
  --color-ink-700:   #0F2B5C;
  --color-ink-900:   #061A3D;

  /* Accent — blueprint cyan for links + interactive state. */
  --color-accent-cyan-300: #6FA8CC;
  --color-accent-cyan-400: #3B82B5;
  --color-accent-cyan-500: #2A6E9C;
  --color-accent-cyan-600: #1F5278;

  /* Signal red — errors, validation failures. */
  --color-signal-red-400: #E55050;
  --color-signal-red-500: #D62828;
  --color-signal-red-600: #A11212;
}

:root {
  color-scheme: light;

  /* Semantic aliases — components reference these via `var(--color-bg)` etc.
     Runtime aliases live here (not @theme) so we can swap them at runtime
     without regenerating utilities. */
  --color-bg:        var(--color-paper-100);
  --color-bg-soft:   var(--color-paper-200);
  --color-fg:        var(--color-ink-700);
  --color-fg-muted:  var(--color-ink-300);
  --color-fg-dim:    var(--color-paper-400);
  --color-accent:    var(--color-accent-cyan-400);
  --color-accent-strong: var(--color-accent-cyan-500);
  --color-border:    var(--color-paper-300);
  --color-warn:      var(--color-signal-red-500);
}

@layer base {
  html {
    background: var(--color-bg);
    color: var(--color-fg);
    font-family: var(--font-sans);
    font-feature-settings: 'cv02', 'cv03', 'cv04', 'cv11';
    /* Technical drawing micro-grid — 16px spacing, 5% opacity navy lines. */
    background-image:
      linear-gradient(to right,  color-mix(in oklab, var(--color-ink-700) 5%, transparent) 1px, transparent 1px),
      linear-gradient(to bottom, color-mix(in oklab, var(--color-ink-700) 5%, transparent) 1px, transparent 1px);
    background-size: 16px 16px;
  }

  body {
    background: transparent;
  }

  h1, h2, h3 {
    font-family: var(--font-display);
    color: var(--color-ink-900);
    font-feature-settings: 'opsz' on;
  }

  code, pre, kbd, samp {
    font-family: var(--font-mono);
  }

  a {
    color: var(--color-accent-cyan-500);
    text-decoration-thickness: 1px;
    text-underline-offset: 2px;
  }

  a:hover {
    color: var(--color-accent-cyan-600);
  }

  ::selection {
    background: color-mix(in oklab, var(--color-accent-cyan-400) 35%, transparent);
    color: var(--color-ink-900);
  }
}

@layer components {
  /* Container width — denser than text-blog, sparser than tier-list site */
  .container-wide {
    width: 100%;
    max-width: 72rem;
    margin-inline: auto;
    padding-inline: 1.25rem;
  }
  @media (min-width: 768px) {
    .container-wide { padding-inline: 2rem; }
  }

  /* Card surface with blueprint dimension annotation treatment.
     Use for tool cards, content panels. */
  .panel {
    background: var(--color-paper-50);
    border: 1px solid var(--color-border);
    border-radius: 0.25rem;
    position: relative;
  }

  /* Display utility — applies serif display font + tighter tracking */
  .display {
    font-family: var(--font-display);
    letter-spacing: -0.01em;
  }
}
```

- [ ] **Step 2: Verify Tailwind compiles**

This step requires the index page to exist (Tailwind only processes referenced classes). Defer verification to Task 14 (build smoke test). For now, just confirm the file is syntactically valid:

```bash
node --check src/styles/global.css 2>&1 || echo "(node --check doesn't validate CSS; visual inspection is the check)"
```

The file is plain CSS + Tailwind directives; visual inspection is the check at this stage.

- [ ] **Step 3: Commit**

```bash
git add src/styles/global.css
git commit -m "feat: lock visual tokens — cream/navy blueprint palette + Fraunces/Inter/JetBrains Mono"
```

---

### Task 5: BaseHead component (SEO + fonts)

**Files:**
- Create: `src/components/BaseHead.astro`

- [ ] **Step 1: Create `src/components/BaseHead.astro`**

```astro
---
import {
  SITE_URL,
  SITE_NAME,
  SITE_DESCRIPTION,
  SITE_LOCALE,
  SITE_TWITTER,
  ADSENSE_CLIENT,
  PLAUSIBLE_DOMAIN,
  CARBON_PLACEMENT,
  CARBON_SERVE,
} from '@/consts';

interface Props {
  title: string;
  description?: string;
  image?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
}

const {
  title,
  description = SITE_DESCRIPTION,
  image = '/og-default.svg',
  type = 'website',
  noindex = false,
} = Astro.props;

const canonical = new URL(Astro.url.pathname, Astro.site ?? SITE_URL).toString();
const ogImage = new URL(image, Astro.site ?? SITE_URL).toString();
const fullTitle = title === SITE_NAME ? title : `${title} · ${SITE_NAME}`;
---

<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="generator" content={Astro.generator} />

<title>{fullTitle}</title>
<meta name="description" content={description} />
<link rel="canonical" href={canonical} />
{noindex && <meta name="robots" content="noindex,nofollow" />}

<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<link rel="alternate" type="application/rss+xml" title={SITE_NAME} href="/rss.xml" />
<link rel="sitemap" href="/sitemap-index.xml" />

<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400..700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
/>

<!-- Open Graph -->
<meta property="og:site_name" content={SITE_NAME} />
<meta property="og:type" content={type} />
<meta property="og:url" content={canonical} />
<meta property="og:title" content={fullTitle} />
<meta property="og:description" content={description} />
<meta property="og:image" content={ogImage} />
<meta property="og:locale" content={SITE_LOCALE} />

<!-- Twitter -->
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content={fullTitle} />
<meta name="twitter:description" content={description} />
<meta name="twitter:image" content={ogImage} />
{SITE_TWITTER && <meta name="twitter:site" content={SITE_TWITTER} />}

<!-- JSON-LD WebSite -->
<script
  type="application/ld+json"
  is:inline
  set:html={JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
  })}
/>

<meta name="theme-color" content="#F5F1E8" />

{
  ADSENSE_CLIENT && (
    <script
      is:inline
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
      crossorigin="anonymous"
    />
  )
}

{
  CARBON_PLACEMENT && CARBON_SERVE && (
    <script
      is:inline
      async
      type="text/javascript"
      src={`//cdn.carbonads.com/carbon.js?serve=${CARBON_SERVE}&placement=${CARBON_PLACEMENT}`}
      id="_carbonads_js"
    />
  )
}

{
  PLAUSIBLE_DOMAIN && (
    <script is:inline defer data-domain={PLAUSIBLE_DOMAIN} src="https://plausible.io/js/script.js" />
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/BaseHead.astro
git commit -m "feat: add BaseHead — SEO meta, OG, JSON-LD, fonts, feature-flagged ad slots"
```

---

### Task 6: Header component

**Files:**
- Create: `src/components/Header.astro`

- [ ] **Step 1: Create `src/components/Header.astro`**

```astro
---
import { SITE_NAME, NAV_ITEMS } from '@/consts';

const path = Astro.url.pathname;

function isActive(href: string) {
  if (href === '/') return path === '/';
  return path.startsWith(href);
}
---

<header class="sticky top-0 z-30 backdrop-blur-md bg-[color:color-mix(in_oklab,var(--color-bg)_85%,transparent)] border-b border-[color:var(--color-border)]">
  <div class="container-wide flex items-center justify-between py-3">
    <a href="/" class="group flex items-center gap-2.5 hover:opacity-90">
      <span
        class="grid place-items-center w-9 h-9 rounded-sm bg-[color:var(--color-ink-700)] text-[color:var(--color-paper-50)] display"
        style="font-size:1.4rem; line-height:1;"
        aria-hidden="true"
      >P</span>
      <span class="display text-[1.25rem] leading-none tracking-tight text-[color:var(--color-ink-900)]">{SITE_NAME}</span>
    </a>

    <nav class="hidden md:flex items-center gap-1 text-sm" aria-label="Primary">
      {
        NAV_ITEMS.slice(0, 6).map((item) => (
          <a
            href={item.href}
            class:list={[
              'px-3 py-2 rounded-sm transition-colors font-medium',
              isActive(item.href)
                ? 'text-[color:var(--color-accent)] bg-[color:color-mix(in_oklab,var(--color-accent)_10%,transparent)]'
                : 'text-[color:var(--color-fg-muted)] hover:text-[color:var(--color-fg)]',
            ]}
          >
            {item.label}
          </a>
        ))
      }
    </nav>

    <button
      type="button"
      aria-label="Open menu"
      aria-controls="mobile-nav"
      class="md:hidden text-[color:var(--color-fg-muted)] hover:text-[color:var(--color-fg)] p-2"
      onclick="document.getElementById('mobile-nav')?.classList.toggle('hidden')"
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M3 6h18M3 12h18M3 18h18" stroke-linecap="round" />
      </svg>
    </button>
  </div>

  <div id="mobile-nav" class="hidden md:hidden border-t border-[color:var(--color-border)]">
    <nav class="container-wide flex flex-col py-2 text-sm" aria-label="Mobile">
      {
        NAV_ITEMS.map((item) => (
          <a
            href={item.href}
            class:list={[
              'px-3 py-3 rounded-sm',
              isActive(item.href)
                ? 'text-[color:var(--color-accent)]'
                : 'text-[color:var(--color-fg-muted)]',
            ]}
          >
            <span class="font-medium">{item.label}</span>
            {item.hint && <span class="ml-2 text-xs text-[color:var(--color-fg-dim)]">{item.hint}</span>}
          </a>
        ))
      }
    </nav>
  </div>
</header>
```

- [ ] **Step 2: Commit**

```bash
git add src/components/Header.astro
git commit -m "feat: add Header with sticky nav + mobile menu"
```

---

### Task 7: Data layer types (categories, tools, models, providers, compare-pairs)

**Files:**
- Create: `src/data/categories.ts`
- Create: `src/data/tools.ts`
- Create: `src/data/models.ts`
- Create: `src/data/providers.ts`
- Create: `src/data/compare-pairs.ts`

Note: `categories.ts` is fully populated with 9 entries because Footer + Header reference it. Other data files are types + empty arrays — populated by phases 02–10.

- [ ] **Step 1: Create `src/data/categories.ts`**

```ts
// Categories drive the top nav, footer links, and per-category landing pages.
// Each tool's category field references one of these slugs.

export const LAST_REVIEWED = '2026-05-10';

export interface Category {
  slug: string;
  name: string;
  href: string;
  group: 'ai' | 'utility';
  oneLiner: string;
  description: string;
}

export const CATEGORIES: Category[] = [
  {
    slug: 'tokens',
    name: 'Tokens',
    href: '/tokens/',
    group: 'ai',
    oneLiner: 'Token counting, visualization, RAG chunking, embedding dimensions.',
    description:
      'Tools for working with LLM tokens. Count tokens for any major model, visualize how text is tokenized, calculate context window usage, estimate RAG chunk sizes, and look up embedding dimensions across providers.',
  },
  {
    slug: 'cost',
    name: 'Cost',
    href: '/cost/',
    group: 'ai',
    oneLiner: 'Per-call and monthly LLM cost calculators, pricing + capability matrix.',
    description:
      'Estimate LLM API spend. Single-call cost calculators, monthly volume estimators, side-by-side pricing tables across providers, capability matrix (context size, JSON mode, tool calling, multimodal), rate-limit / TPM math.',
  },
  {
    slug: 'format',
    name: 'Format',
    href: '/format/',
    group: 'ai',
    oneLiner: 'Convert between OpenAI / Anthropic / Gemini chat formats, SSE streams, XML tags.',
    description:
      'Transform LLM I/O between provider-specific shapes. Chat message format conversion, SSE / streaming response viewer, Anthropic XML tag conversion.',
  },
  {
    slug: 'schema',
    name: 'Schema',
    href: '/schema/',
    group: 'ai',
    oneLiner: 'JSON Schema ↔ OpenAI function / Anthropic tool / OpenAPI / Pydantic / TypeScript.',
    description:
      'Generate and convert tool-calling schemas. JSON Schema to OpenAI function-calling shape, JSON Schema to Anthropic tool definition, OpenAPI to tool definitions, Pydantic / TypeScript interface to JSON Schema.',
  },
  {
    slug: 'prompt',
    name: 'Prompt',
    href: '/prompt/',
    group: 'ai',
    oneLiner: 'Prompt template builders, system prompt analyzers, few-shot formatters, prompt diff.',
    description:
      'Build and inspect prompts. Variable templating, XML tag insertion, few-shot example formatting, system prompt structure analysis, side-by-side prompt diff.',
  },
  {
    slug: 'mcp',
    name: 'MCP',
    href: '/mcp/',
    group: 'ai',
    oneLiner: 'Model Context Protocol server config generation and tool definition validation.',
    description:
      'Tools for the Model Context Protocol. Generate MCP server config blocks, validate tool definitions against the MCP schema.',
  },
  {
    slug: 'json',
    name: 'JSON',
    href: '/json/',
    group: 'utility',
    oneLiner: 'JSON formatter, JSONPath playground, JSON ↔ YAML / CSV.',
    description:
      'General JSON utilities. Format / minify / validate, JSONPath query playground, conversion to and from YAML and CSV.',
  },
  {
    slug: 'regex',
    name: 'Regex',
    href: '/regex/',
    group: 'utility',
    oneLiner: 'Test regex patterns with capture-group breakdowns and step-by-step explanations.',
    description:
      'Regex tester and explainer. Step through pattern matching, see capture groups highlighted, get plain-English explanation of pattern fragments.',
  },
  {
    slug: 'encoding',
    name: 'Encoding',
    href: '/encoding/',
    group: 'utility',
    oneLiner: 'Base64, URL encode / decode, JWT decoder, UUID, Unix timestamps.',
    description:
      'Common encoding and identifier utilities. Base64 and URL encode / decode, JWT decoder (no signature verification), UUID v4 / v7 generator, Unix timestamp converter.',
  },
];

export function getCategory(slug: string): Category | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}
```

- [ ] **Step 2: Create `src/data/tools.ts`**

```ts
// Tool registry — each entry corresponds to a /tools/<slug>/ page.
// Populated incrementally by phases 02–09 (Phase 1 ships an empty array
// so categories pages render with "Tools coming soon" markers).

export const LAST_REVIEWED = '2026-05-10';

export interface Tool {
  slug: string;             // URL slug, used in /tools/<slug>/
  name: string;             // display name
  oneLiner: string;         // single-sentence purpose
  category: string;         // matches Category.slug
  status: 'live' | 'planned';
  lastReviewed: string;     // ISO date — the page's content review timestamp
  // Phase 2+ adds richer fields (tags, related, libraryRefs, etc.)
}

export const TOOLS: Tool[] = [];

export function toolsByCategory(categorySlug: string): Tool[] {
  return TOOLS.filter((t) => t.category === categorySlug && t.status === 'live');
}

export function getTool(slug: string): Tool | undefined {
  return TOOLS.find((t) => t.slug === slug);
}
```

- [ ] **Step 3: Create `src/data/models.ts`**

```ts
// LLM model registry — pricing, capabilities, embedding dimensions.
// Populated by phase 03 (token tools) and phase 04 (cost tools).

export const LAST_REVIEWED = '2026-05-10';

export interface ModelCapabilities {
  multimodal: boolean;
  jsonMode: boolean;
  toolCalling: boolean;
  vision: boolean;
  audio: boolean;
}

export interface Model {
  id: string;                     // canonical id, e.g. 'gpt-4o', 'claude-3-7-sonnet'
  provider: string;               // matches Provider.id
  name: string;                   // display name
  contextTokens: number;          // max context window
  outputTokens: number;           // max output tokens (often distinct from context)
  inputPricePerMillionUsd: number;
  outputPricePerMillionUsd: number;
  embeddingDim: number | null;    // null for non-embedding models
  capabilities: ModelCapabilities;
  releasedDate: string;           // ISO date
  source: string;                 // canonical pricing source URL
}

export const MODELS: Model[] = [];

export function getModel(id: string): Model | undefined {
  return MODELS.find((m) => m.id === id);
}
```

- [ ] **Step 4: Create `src/data/providers.ts`**

```ts
// LLM provider registry. Powers cost / format / pricing tools.

export const LAST_REVIEWED = '2026-05-10';

export interface Provider {
  id: string;             // canonical id, e.g. 'openai', 'anthropic'
  name: string;           // display name
  baseUrl: string;        // public API base URL
  docsUrl: string;        // public docs entry point
  affiliateUrl: string;   // referral URL when user clicks "sign up" affiliate cards. Empty if no program.
}

export const PROVIDERS: Provider[] = [];

export function getProvider(id: string): Provider | undefined {
  return PROVIDERS.find((p) => p.id === id);
}
```

- [ ] **Step 5: Create `src/data/compare-pairs.ts`**

```ts
// Compare-page registry. Each pair generates a /compare/<a>-vs-<b>/ page.
// Populated by phase 10.

export const LAST_REVIEWED = '2026-05-10';

export interface ComparePair {
  slug: string;       // URL slug, e.g. 'gpt-4o-vs-claude-3-7-sonnet'
  title: string;      // display title
  leftId: string;     // model id or concept id (whichever applies)
  rightId: string;
  kind: 'model' | 'format' | 'concept';
  oneLiner: string;
}

export const COMPARE_PAIRS: ComparePair[] = [];

export function getComparePair(slug: string): ComparePair | undefined {
  return COMPARE_PAIRS.find((p) => p.slug === slug);
}
```

- [ ] **Step 6: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors. (May complain about pages not existing yet; ignore those — strictly checking the data files.)

- [ ] **Step 7: Commit**

```bash
git add src/data/
git commit -m "feat: define data-layer types — categories (9 populated) + tools/models/providers/compare-pairs schemas"
```

---

### Task 8: Footer component (with LAST_REVIEWED aggregation)

**Files:**
- Create: `src/components/Footer.astro`

- [ ] **Step 1: Create `src/components/Footer.astro`**

```astro
---
import { SITE_NAME, SNAPSHOT_DATE, CONTACT_EMAIL } from '@/consts';
import { CATEGORIES } from '@/data/categories';

// LAST_REVIEWED aggregation. Each data file exports its own constant.
// As phases 03+ add data files, import them here and feed into
// `freshnessSignal()` so the footer always shows the OLDEST review date.
import { LAST_REVIEWED as CATEGORIES_LAST } from '@/data/categories';
import { LAST_REVIEWED as TOOLS_LAST } from '@/data/tools';
import { LAST_REVIEWED as MODELS_LAST } from '@/data/models';
import { LAST_REVIEWED as PROVIDERS_LAST } from '@/data/providers';
import { LAST_REVIEWED as COMPARE_LAST } from '@/data/compare-pairs';

function freshnessSignal(): string {
  const dates = [CATEGORIES_LAST, TOOLS_LAST, MODELS_LAST, PROVIDERS_LAST, COMPARE_LAST].filter(Boolean);
  if (dates.length === 0) return SNAPSHOT_DATE;
  return dates.sort()[0]; // oldest = the freshness signal
}

const reviewedDate = freshnessSignal();
const year = new Date().getFullYear();

const aiCategories = CATEGORIES.filter((c) => c.group === 'ai');
const utilityCategories = CATEGORIES.filter((c) => c.group === 'utility');
---

<footer class="mt-24 border-t border-[color:var(--color-border)]">
  <div class="container-wide py-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4 text-sm text-[color:var(--color-fg-muted)]">
    <div>
      <div class="display text-[color:var(--color-ink-900)] text-lg">{SITE_NAME}</div>
      <p class="mt-2 leading-relaxed">
        AI-era dev utilities. Static, fast, no signup. Independent — not affiliated with OpenAI, Anthropic, Google, or any LLM provider.
      </p>
      <p class="mt-2 text-xs">
        Contact: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
      </p>
    </div>

    <div>
      <div class="text-[color:var(--color-fg)] font-medium mb-2">AI tooling</div>
      <ul class="space-y-1.5">
        {aiCategories.map((c) => (
          <li><a href={c.href}>{c.name}</a></li>
        ))}
      </ul>
    </div>

    <div>
      <div class="text-[color:var(--color-fg)] font-medium mb-2">Utilities</div>
      <ul class="space-y-1.5">
        {utilityCategories.map((c) => (
          <li><a href={c.href}>{c.name}</a></li>
        ))}
      </ul>
    </div>

    <div>
      <div class="text-[color:var(--color-fg)] font-medium mb-2">Site</div>
      <ul class="space-y-1.5">
        <li><a href="/about/">About</a></li>
        <li><a href="/privacy/">Privacy</a></li>
        <li><a href="/terms/">Terms</a></li>
        <li><a href="/rss.xml">RSS</a></li>
      </ul>
      <div class="mt-3 text-xs">
        Data reviewed: <time datetime={reviewedDate} class="text-[color:var(--color-fg)]">{reviewedDate}</time>
      </div>
    </div>
  </div>

  <div class="border-t border-[color:var(--color-border)] py-4">
    <div class="container-wide flex flex-wrap gap-3 items-center justify-between text-xs text-[color:var(--color-fg-dim)]">
      <span>© {year} {SITE_NAME}</span>
    </div>
  </div>
</footer>
```

- [ ] **Step 2: Commit**

```bash
git add src/components/Footer.astro
git commit -m "feat: add Footer with LAST_REVIEWED aggregation across data files"
```

---

### Task 9: BaseLayout

**Files:**
- Create: `src/layouts/BaseLayout.astro`

- [ ] **Step 1: Create `src/layouts/BaseLayout.astro`**

```astro
---
import '@/styles/global.css';
import BaseHead from '@/components/BaseHead.astro';
import Header from '@/components/Header.astro';
import Footer from '@/components/Footer.astro';

interface Props {
  title: string;
  description?: string;
  image?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
}

const { title, description, image, type, noindex } = Astro.props;
---

<!doctype html>
<html lang="en">
  <head>
    <BaseHead {title} {description} {image} {type} {noindex} />
  </head>
  <body class="min-h-screen flex flex-col">
    <Header />
    <main class="flex-1">
      <slot />
    </main>
    <Footer />
  </body>
</html>
```

- [ ] **Step 2: Commit**

```bash
git add src/layouts/BaseLayout.astro
git commit -m "feat: add BaseLayout (html shell + Header + main slot + Footer)"
```

---

### Task 10: Placeholder homepage

**Files:**
- Create: `src/pages/index.astro`

- [ ] **Step 1: Create `src/pages/index.astro`**

```astro
---
import BaseLayout from '@/layouts/BaseLayout.astro';
import { CATEGORIES } from '@/data/categories';
import { SITE_TAGLINE, SITE_NAME } from '@/consts';

const aiCategories = CATEGORIES.filter((c) => c.group === 'ai');
const utilityCategories = CATEGORIES.filter((c) => c.group === 'utility');
---

<BaseLayout title={SITE_NAME}>
  <section class="container-wide pt-12 pb-10 md:pt-20 md:pb-14">
    <p class="text-xs uppercase tracking-[0.18em] text-[color:var(--color-accent-cyan-500)] mb-3 font-mono">
      Promptyard · v0
    </p>
    <h1 class="display text-4xl md:text-5xl lg:text-6xl leading-[1.05] text-[color:var(--color-ink-900)] max-w-3xl">
      AI-era dev utilities.
      <span class="text-[color:var(--color-accent-cyan-500)]">Static, fast, no signup.</span>
    </h1>
    <p class="mt-5 max-w-2xl text-base md:text-lg text-[color:var(--color-fg-muted)] leading-relaxed">
      Browser-only tools for engineers building with LLM APIs. Token counters, cost calculators, schema converters, MCP tooling. Everything runs in your browser; nothing leaves your machine.
    </p>
  </section>

  <section class="container-wide pb-10">
    <h2 class="display text-2xl md:text-3xl text-[color:var(--color-ink-900)] mb-4">AI tooling</h2>
    <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {aiCategories.map((c) => (
        <a href={c.href} class="panel block p-5 hover:border-[color:var(--color-accent-cyan-400)] transition-colors">
          <div class="display text-xl text-[color:var(--color-ink-900)]">{c.name}</div>
          <p class="mt-2 text-sm text-[color:var(--color-fg-muted)] leading-relaxed">{c.oneLiner}</p>
          <div class="mt-3 text-xs uppercase tracking-wide text-[color:var(--color-accent-cyan-500)] font-mono">Tools coming soon →</div>
        </a>
      ))}
    </div>
  </section>

  <section class="container-wide pb-20">
    <h2 class="display text-2xl md:text-3xl text-[color:var(--color-ink-900)] mb-4">Utilities</h2>
    <div class="grid gap-4 md:grid-cols-3">
      {utilityCategories.map((c) => (
        <a href={c.href} class="panel block p-5 hover:border-[color:var(--color-accent-cyan-400)] transition-colors">
          <div class="display text-xl text-[color:var(--color-ink-900)]">{c.name}</div>
          <p class="mt-2 text-sm text-[color:var(--color-fg-muted)] leading-relaxed">{c.oneLiner}</p>
          <div class="mt-3 text-xs uppercase tracking-wide text-[color:var(--color-accent-cyan-500)] font-mono">Tools coming soon →</div>
        </a>
      ))}
    </div>
  </section>
</BaseLayout>
```

- [ ] **Step 2: Smoke test build**

```bash
npm run build
```

Expected: build succeeds. Pages dist/ contains `index.html`. The category links 404 for now (those landings come in later phases) — that's expected.

- [ ] **Step 3: Commit**

```bash
git add src/pages/index.astro
git commit -m "feat: placeholder homepage with category grid"
```

---

### Task 11: Compliance pages (about, privacy, terms, 404)

**Files:**
- Create: `src/pages/about.astro`
- Create: `src/pages/privacy.astro`
- Create: `src/pages/terms.astro`
- Create: `src/pages/404.astro`

- [ ] **Step 1: Create `src/pages/about.astro`**

```astro
---
import BaseLayout from '@/layouts/BaseLayout.astro';
import { SITE_NAME, CONTACT_EMAIL } from '@/consts';
---

<BaseLayout title="About" description="What Promptyard is, who runs it, and why it exists.">
  <article class="container-wide py-12 max-w-prose">
    <h1 class="display text-4xl text-[color:var(--color-ink-900)]">About {SITE_NAME}</h1>

    <h2 class="display text-2xl mt-10">What this is</h2>
    <p class="mt-3 leading-relaxed">
      A static dev utility site for engineers building with LLM APIs. Token counters, cost calculators, schema converters, MCP tooling, and the boring-but-useful generic utilities (JSON formatter, regex tester, base64) — all running in your browser. No signup, no telemetry, no backend.
    </p>

    <h2 class="display text-2xl mt-10">Who runs it</h2>
    <p class="mt-3 leading-relaxed">
      Independent developer-built tool. Not affiliated with OpenAI, Anthropic, Google, or any LLM provider. Trademarks belong to their respective owners.
    </p>

    <h2 class="display text-2xl mt-10">Editorial standards</h2>
    <ul class="mt-3 space-y-2 leading-relaxed">
      <li>Pricing data is reviewed monthly. Each data file declares a <code>LAST_REVIEWED</code> date; the footer surfaces the oldest.</li>
      <li>Token counters use canonical tokenizer libraries (e.g., <code>js-tiktoken</code> for OpenAI, <code>@anthropic-ai/tokenizer</code> for Anthropic). Where a public tokenizer is approximate, that's flagged on the tool page.</li>
      <li>All tools run client-side. Nothing about your input ever leaves your browser.</li>
      <li>When a tool page mentions a third-party product, we may include an affiliate link. Affiliate links are always disclosed inline.</li>
    </ul>

    <h2 class="display text-2xl mt-10">Contact</h2>
    <p class="mt-3 leading-relaxed">
      <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
    </p>
  </article>
</BaseLayout>
```

- [ ] **Step 2: Create `src/pages/privacy.astro`**

```astro
---
import BaseLayout from '@/layouts/BaseLayout.astro';
import { SITE_NAME, CONTACT_EMAIL, SNAPSHOT_DATE } from '@/consts';
---

<BaseLayout title="Privacy" description={`How ${SITE_NAME} handles your data. (Spoiler: it doesn't.)`}>
  <article class="container-wide py-12 max-w-prose">
    <h1 class="display text-4xl text-[color:var(--color-ink-900)]">Privacy Policy</h1>
    <p class="mt-2 text-sm text-[color:var(--color-fg-muted)]">Last updated: <time datetime={SNAPSHOT_DATE}>{SNAPSHOT_DATE}</time></p>

    <h2 class="display text-2xl mt-10">Data we collect</h2>
    <p class="mt-3 leading-relaxed">
      None. {SITE_NAME} is a fully static site. Nothing you type into any tool is sent to our server, because we don't have a server. All computation happens locally in your browser.
    </p>

    <h2 class="display text-2xl mt-10">Cookies</h2>
    <p class="mt-3 leading-relaxed">
      We don't set tracking cookies. If a tool stores user preferences (e.g., your selected default model), it uses your browser's <code>localStorage</code> — which is private to your browser and never sent to us.
    </p>

    <h2 class="display text-2xl mt-10">Third-party content</h2>
    <p class="mt-3 leading-relaxed">
      The site loads webfonts from Google Fonts. Google logs the IP addresses of font requests; see Google's privacy policy for details. We don't load Google Analytics, AdSense, or other behavior trackers.
    </p>
    <p class="mt-3 leading-relaxed">
      Some pages include affiliate links to LLM providers. Clicking an affiliate link sends you to the provider's site; what they do with that visit is governed by their privacy policy, not ours.
    </p>

    <h2 class="display text-2xl mt-10">Analytics</h2>
    <p class="mt-3 leading-relaxed">
      We use Cloudflare Web Analytics, which is cookieless and IP-anonymized. It tells us aggregate page views; it cannot identify individuals.
    </p>

    <h2 class="display text-2xl mt-10">Contact</h2>
    <p class="mt-3 leading-relaxed">
      Questions: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
    </p>
  </article>
</BaseLayout>
```

- [ ] **Step 3: Create `src/pages/terms.astro`**

```astro
---
import BaseLayout from '@/layouts/BaseLayout.astro';
import { SITE_NAME, SNAPSHOT_DATE } from '@/consts';
---

<BaseLayout title="Terms" description={`${SITE_NAME} terms of use.`}>
  <article class="container-wide py-12 max-w-prose">
    <h1 class="display text-4xl text-[color:var(--color-ink-900)]">Terms of Use</h1>
    <p class="mt-2 text-sm text-[color:var(--color-fg-muted)]">Last updated: <time datetime={SNAPSHOT_DATE}>{SNAPSHOT_DATE}</time></p>

    <h2 class="display text-2xl mt-10">Use at your own risk</h2>
    <p class="mt-3 leading-relaxed">
      {SITE_NAME} provides developer utilities "as is" without warranty. Token counts, pricing data, and capability matrices are approximations — verify with the official provider docs before making engineering decisions that depend on exact values.
    </p>

    <h2 class="display text-2xl mt-10">Trademarks</h2>
    <p class="mt-3 leading-relaxed">
      OpenAI, GPT, Anthropic, Claude, Google, Gemini, and other LLM provider names are trademarks of their respective owners. Mention here is descriptive — {SITE_NAME} is independent and not affiliated with any provider.
    </p>

    <h2 class="display text-2xl mt-10">Affiliate disclosure</h2>
    <p class="mt-3 leading-relaxed">
      Some links to third-party services are affiliate links. We earn a referral fee when you sign up through them. Affiliate status is disclosed inline next to the link. Affiliate fees do not influence which tools or services we cover.
    </p>

    <h2 class="display text-2xl mt-10">Open source</h2>
    <p class="mt-3 leading-relaxed">
      Tool implementations are derived from open-source libraries (tiktoken, papaparse, jsonpath-plus, etc.). Each tool page lists the underlying library where applicable.
    </p>
  </article>
</BaseLayout>
```

- [ ] **Step 4: Create `src/pages/404.astro`**

```astro
---
import BaseLayout from '@/layouts/BaseLayout.astro';
---

<BaseLayout title="Not found" noindex>
  <section class="container-wide py-24 text-center">
    <p class="text-xs uppercase tracking-[0.18em] text-[color:var(--color-accent-cyan-500)] font-mono">404</p>
    <h1 class="display text-4xl md:text-5xl text-[color:var(--color-ink-900)] mt-3">Page not found</h1>
    <p class="mt-4 text-[color:var(--color-fg-muted)]">
      The page you're looking for moved or never existed. Try the <a href="/">homepage</a> or jump to a category:
    </p>
    <div class="mt-6 flex flex-wrap gap-2 justify-center">
      <a href="/tokens/" class="panel inline-block px-4 py-2 text-sm">Tokens</a>
      <a href="/cost/" class="panel inline-block px-4 py-2 text-sm">Cost</a>
      <a href="/schema/" class="panel inline-block px-4 py-2 text-sm">Schema</a>
      <a href="/json/" class="panel inline-block px-4 py-2 text-sm">JSON</a>
    </div>
  </section>
</BaseLayout>
```

- [ ] **Step 5: Smoke test build**

```bash
npm run build
```

Expected: build succeeds. `dist/about/`, `dist/privacy/`, `dist/terms/`, `dist/404.html` all generated.

- [ ] **Step 6: Commit**

```bash
git add src/pages/about.astro src/pages/privacy.astro src/pages/terms.astro src/pages/404.astro
git commit -m "feat: compliance pages — about, privacy, terms, 404"
```

---

### Task 12: RSS scaffold + robots.txt + Cloudflare headers

**Files:**
- Create: `src/pages/rss.xml.ts`
- Create: `public/robots.txt`
- Create: `public/_headers`
- Create: `public/_redirects`

- [ ] **Step 1: Create `src/pages/rss.xml.ts`**

```ts
import type { APIRoute } from 'astro';
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION } from '@/consts';

// Minimal RSS scaffold. Phase 11 (guides) will populate items.
// Phase 02 (per-tool template) may add tool-launch items.

export const GET: APIRoute = () => {
  const items: { title: string; link: string; description: string; pubDate: string }[] = [];

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${SITE_NAME}</title>
    <link>${SITE_URL}</link>
    <description>${SITE_DESCRIPTION}</description>
    <language>en-us</language>
${items
  .map(
    (i) => `    <item>
      <title>${i.title}</title>
      <link>${i.link}</link>
      <description>${i.description}</description>
      <pubDate>${i.pubDate}</pubDate>
    </item>`,
  )
  .join('\n')}
  </channel>
</rss>`;

  return new Response(rss, {
    headers: { 'Content-Type': 'application/xml' },
  });
};
```

- [ ] **Step 2: Create `public/robots.txt`**

```
User-agent: *
Allow: /

Sitemap: https://promptyard.dev/sitemap-index.xml
```

- [ ] **Step 3: Create `public/_headers`**

```
/*
  Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  X-Frame-Options: DENY

/_astro/*
  Cache-Control: public, max-age=31536000, immutable

/fonts/*
  Cache-Control: public, max-age=31536000, immutable

/*.html
  Cache-Control: public, max-age=300, must-revalidate
```

- [ ] **Step 4: Create `public/_redirects`**

```
# 301 redirects for canonical URLs.
# Empty for now — Phase 12 (launch ops) populates with any short-form
# redirects discovered via real inbound links.
```

- [ ] **Step 5: Smoke build to verify rss.xml renders**

```bash
npm run build
```

Expected: `dist/rss.xml` generated; `dist/_headers` and `dist/_redirects` copied from public/; `dist/sitemap-index.xml` generated by `@astrojs/sitemap`.

Verify rss.xml contents:

```bash
head -20 dist/rss.xml
```

Expected: valid RSS skeleton with empty `<channel>`, no items.

- [ ] **Step 6: Commit**

```bash
git add src/pages/rss.xml.ts public/robots.txt public/_headers public/_redirects
git commit -m "feat: RSS scaffold + robots.txt + Cloudflare _headers and _redirects"
```

---

### Task 13: Placeholder favicon + OG image

**Files:**
- Create: `public/favicon.svg`
- Create: `public/og-default.svg`

- [ ] **Step 1: Create `public/favicon.svg`**

A 64×64 navy-on-cream square with the letter P in display serif. Mirrors the brand mark.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="6" fill="#0F2B5C"/>
  <text x="32" y="44" font-family="Fraunces, Georgia, serif" font-size="40" font-weight="600" fill="#F5F1E8" text-anchor="middle">P</text>
</svg>
```

- [ ] **Step 2: Create `public/og-default.svg`**

A 1200×630 OG card with cream paper bg, navy title, blueprint cyan tagline, and a subtle grid backing — placeholder until Phase 12 finalizes brand assets.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#0F2B5C" stroke-opacity="0.06" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1200" height="630" fill="#F5F1E8"/>
  <rect width="1200" height="630" fill="url(#grid)"/>
  <rect x="64" y="80" width="96" height="96" rx="8" fill="#0F2B5C"/>
  <text x="112" y="148" font-family="Fraunces, Georgia, serif" font-size="64" font-weight="600" fill="#F5F1E8" text-anchor="middle">P</text>
  <text x="64" y="312" font-family="Fraunces, Georgia, serif" font-size="84" font-weight="600" fill="#061A3D">Promptyard</text>
  <text x="64" y="380" font-family="Inter, system-ui, sans-serif" font-size="34" fill="#0F2B5C">AI-era dev utilities.</text>
  <text x="64" y="424" font-family="Inter, system-ui, sans-serif" font-size="34" fill="#3B82B5">Static, fast, no signup.</text>
  <text x="64" y="540" font-family="JetBrains Mono, ui-monospace, monospace" font-size="22" fill="#5B6B7D">promptyard.dev</text>
</svg>
```

- [ ] **Step 3: Verify build still clean**

```bash
npm run build
```

Expected: build succeeds. `dist/favicon.svg` and `dist/og-default.svg` copied from public/.

- [ ] **Step 4: Commit**

```bash
git add public/favicon.svg public/og-default.svg
git commit -m "feat: placeholder favicon + OG card (navy-on-cream brand square)"
```

---

### Task 14: Cloudflare Pages deploy workflow

**Files:**
- Create: `.github/workflows/deploy.yml`
- Create: `.github/workflows/maintenance-reminder.yml`

- [ ] **Step 1: Create `.github/workflows/deploy.yml`**

```yaml
name: Deploy to Cloudflare Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

jobs:
  deploy:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      deployments: write
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version-file: .nvmrc
          cache: npm

      - run: npm ci

      - run: npm run build

      - name: Deploy to Cloudflare Pages
        uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
          command: pages deploy dist --project-name=promptyard --branch=main
```

Note: this workflow requires `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` GitHub secrets, plus a Cloudflare Pages project named `promptyard` to exist. Setup is part of Phase 12 (launch ops); workflow lands here so the repo is deploy-ready when secrets land.

- [ ] **Step 2: Create `.github/workflows/maintenance-reminder.yml`**

```yaml
name: Maintenance reminder

on:
  schedule:
    - cron: '0 9 1 * *'  # 09:00 UTC on the 1st of every month
  workflow_dispatch:

jobs:
  remind:
    runs-on: ubuntu-latest
    permissions:
      issues: write
    steps:
      - uses: actions/github-script@v7
        with:
          script: |
            const today = new Date().toISOString().slice(0, 10);
            const body = [
              `Monthly maintenance pass for Promptyard. Run through this checklist before closing.`,
              ``,
              `**Pricing data refresh**`,
              `- [ ] \`src/data/models.ts\` — verify each model's input/output prices against the provider's pricing page; bump \`releasedDate\` if a new model dropped.`,
              `- [ ] \`src/data/providers.ts\` — verify base URLs and affiliate URLs still resolve.`,
              ``,
              `**Tokenizer accuracy**`,
              `- [ ] Verify \`js-tiktoken\` and \`@anthropic-ai/tokenizer\` package versions still resolve to current encodings.`,
              ``,
              `**LAST_REVIEWED bumps**`,
              `- [ ] Bump the \`LAST_REVIEWED\` constant in any data file you actually changed. Do NOT mass-bump — the footer surfaces the OLDEST date as a freshness signal.`,
              ``,
              `**Build sanity**`,
              `- [ ] \`npm run build\` clean.`,
              `- [ ] \`npm run typecheck\` clean.`,
              ``,
              `Auto-opened on ${today} by .github/workflows/maintenance-reminder.yml`,
            ].join('\n');

            await github.rest.issues.create({
              owner: context.repo.owner,
              repo: context.repo.repo,
              title: `Monthly maintenance — ${today}`,
              body,
              labels: ['maintenance'],
            });
```

- [ ] **Step 3: Commit**

```bash
git add .github/workflows/deploy.yml .github/workflows/maintenance-reminder.yml
git commit -m "ci: Cloudflare Pages deploy workflow + monthly maintenance reminder"
```

---

### Task 15: Final smoke test + foundation done

**Files:** none (verification only)

- [ ] **Step 1: Clean dist + reinstall + full build**

```bash
rm -rf dist node_modules
npm install
npm run build
```

Expected: build succeeds with no TypeScript errors. Output should include:
- `dist/index.html`
- `dist/about/index.html`
- `dist/privacy/index.html`
- `dist/terms/index.html`
- `dist/404.html`
- `dist/rss.xml`
- `dist/sitemap-index.xml`
- `dist/sitemap-0.xml`
- `dist/favicon.svg`
- `dist/og-default.svg`
- `dist/_headers`
- `dist/_redirects`
- `dist/_astro/*` (compiled assets)

- [ ] **Step 2: Page count check**

```bash
find dist -name 'index.html' | wc -l
```

Expected: `5` (homepage + 4 compliance pages: about, privacy, terms, 404 has its own structure).

Adjust if the count is off — find missing or extra pages.

- [ ] **Step 3: Typecheck**

```bash
npm run typecheck
```

Expected: no errors.

- [ ] **Step 4: Dev server smoke**

```bash
npm run dev &
DEV_PID=$!
sleep 6
curl -sf http://localhost:4321/ > /dev/null && echo "homepage OK" || echo "homepage FAIL"
curl -sf http://localhost:4321/about/ > /dev/null && echo "about OK" || echo "about FAIL"
curl -sf http://localhost:4321/privacy/ > /dev/null && echo "privacy OK" || echo "privacy FAIL"
curl -sf http://localhost:4321/terms/ > /dev/null && echo "terms OK" || echo "terms FAIL"
curl -sf http://localhost:4321/rss.xml > /dev/null && echo "rss OK" || echo "rss FAIL"
kill $DEV_PID 2>/dev/null
```

Expected: all five lines print "... OK".

- [ ] **Step 5: Final foundation commit**

```bash
git add -u
git commit --allow-empty -m "chore: phase 01 (foundation) complete — 5 pages, deploy-ready"
```

- [ ] **Step 6: Tag the milestone**

```bash
git tag -a phase-01-done -m "Foundation complete — empty deployable site"
```

---

## Phase 01 done definition

This phase is done when:
- All 15 tasks checked off.
- `npm run build` succeeds with zero TypeScript errors.
- `npm run typecheck` clean.
- 5 pages generate in `dist/` (home, about, privacy, terms, 404).
- `dist/rss.xml` and `dist/sitemap-index.xml` exist.
- `dist/_headers` and `dist/_redirects` are copied through.
- `git tag phase-01-done` exists at HEAD.

After this, write the Phase 02 plan (per-tool page template + 2 reference tools: `base64` and `token-counter`) and proceed.
