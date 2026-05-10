# Design: Promptyard (AI-era dev utility site)

Working name; locked at 2026-05-10. Identity baked into ~67 launch pages — late changes are expensive.

## What this is

A static dev utility site targeted at engineers who build with LLM APIs. Differentiates from existing utility sites by:

- **AI-specialist tool mix** (25 of 35 launch tools are LLM/AI workflow utilities; 10 are general)
- **Per-tool SEO landing pages** (vs single-SPA competitors like it-tools.tech)
- **Pure static, WASM-driven** (no backend, no signup, no BYOK gating in MVP)

Mirrors the user's existing game-tracker pattern: Astro + Tailwind + Cloudflare Pages, ~67 launch pages, monetized via affiliate + later sponsorships rather than AdSense (weak for an adblock-heavy dev audience).

## Brand

- **Name (working):** Promptyard
- **Domain (working):** promptyard.dev — verify availability and register before launch
- **Tagline:** *AI-era dev utilities. Static, fast, no signup.*
- **Voice:** Senior LLM-integration engineer. Concise, factual. No "supercharge your AI workflow" marketing. Errs toward technical accuracy over warmth.

### Voice examples

1. "Counts tokens for GPT-4o, Claude 3.7, and Gemini 2.x. Tokenizer-exact, runs in your browser. Zero requests leave your machine."
2. "Convert OpenAI function-calling JSON to Anthropic's tool format. Strict mode catches the three things people forget."
3. "Estimating cost? Pick a model, paste a sample request, set monthly volume. Output's a number — not a marketing page."

## Audience

Primary: engineers writing LLM integration code who use Cursor, Claude Code, or VSCode. They:

- Already have provider API keys and ship to production
- Bookmark single-purpose tools, hate dashboards
- Run adblock; will not click banner ads
- Will click an affiliate link inline if the recommendation is concrete and contextual

Secondary: TS / Python devs evaluating providers, deciding architecture.

Not the audience: hobbyists searching "free ChatGPT alternatives", marketers, no-code builders.

## Visual identity

### Palette (locked)

```css
/* Sampled from technical drawing / blueprint references — distinct from prior projects */
--color-paper-50:  #FAF7F0;  /* lightest cream */
--color-paper-100: #F5F1E8;  /* primary cream paper bg */
--color-paper-200: #E8E2D2;  /* card surface */
--color-paper-300: #D5CDB6;
--color-paper-400: #A39A82;  /* muted label */
--color-ink-300:   #5B6B7D;  /* slate secondary */
--color-ink-500:   #1F3A6B;  /* mid navy */
--color-ink-700:   #0F2B5C;  /* navy ink — primary text + brand */
--color-ink-900:   #061A3D;  /* deepest, headlines */

--color-accent-cyan-400: #3B82B5;  /* blueprint cyan — links, active state */
--color-accent-cyan-500: #2A6E9C;
--color-accent-cyan-600: #1F5278;

--color-signal-red-500: #D62828;  /* errors, validation fail */
--color-signal-red-600: #A11212;
```

Token name change vs prior projects: `--color-paper-*` (cream paper bg) and `--color-ink-*` (navy ink for text) — references blueprint paper, not the comic-panel idiom (RivalsLab) or hex-grid metaphor (MapleAhead).

### Typography (locked)

```css
--font-display: 'Fraunces', 'Source Serif Pro', Georgia, serif;
--font-sans:    'Inter', ui-sans-serif, system-ui, sans-serif;
--font-mono:    'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
```

- **Display (h1, h2, brand, hero):** Fraunces — variable serif, editorial confidence. Soft mode for body display, sharper mode for hero.
- **Body:** Inter — neutral, scannable.
- **Mono:** JetBrains Mono — for code, data tables, numbers.

Google Fonts: `https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400..700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap`

### Motif (locked)

**Primary: Technical drawing micro-grid**
- 4–6% opacity grid lines (8px or 16px spacing) as page background
- Implemented via inline SVG `<pattern>` in CSS

**Secondary: Dimension annotations**
- Cards have a subtle "dimension line" treatment (small ticks at corners, small navy numerals near edges)
- Tool result cards show "measurements" (token count, char count, byte size) styled like blueprint annotations

**Tertiary: Drafting instrument iconography**
- Section dividers use a thin compass / triangle / rule motif
- Brand mark: a stylized T-square + caliper combined, navy on cream square

**Forbidden:**
- Gradients, neon glow, glassmorphism (typical AI marketing site cues)
- Hex grids (used by MapleAhead)
- Comic half-tone (used by RivalsLab)
- Yellow / amber / jade / cinnabar accents (used by prior projects)

## Tool inventory (MVP — 35)

### Category A: AI / LLM (25 tools)

| Slug | Name | Static method |
|---|---|---|
| token-counter | Token Counter | js-tiktoken / @anthropic-ai/tokenizer |
| token-multi-compare | Multi-model Token Compare | tokenizer libs |
| token-visualizer | Tokenization Visualizer | tokenizer libs |
| context-window | Context Window Calculator | tokenizer + static models data |
| llm-cost-single | LLM Single-call Cost Calculator | static prices + math |
| llm-cost-monthly | LLM Monthly Cost Estimator | static prices + form |
| llm-pricing-table | LLM Pricing Comparison Table | static curated data |
| llm-capability-matrix | LLM Capability Matrix | static data |
| message-format-convert | OpenAI ↔ Anthropic ↔ Gemini Message Format | pure transform |
| schema-to-openai-fn | JSON Schema → OpenAI Function Calling | transform |
| schema-to-anthropic-tool | JSON Schema → Anthropic Tool | transform |
| openapi-to-tools | OpenAPI → Tool Definitions | transform |
| pydantic-to-schema | Pydantic Model → JSON Schema | quicktype |
| ts-to-schema | TypeScript Interface → JSON Schema | quicktype |
| prompt-builder | Prompt Template Builder | UI scaffolding |
| prompt-analyzer | System Prompt Analyzer | heuristics |
| few-shot-formatter | Few-shot Examples Formatter | UI |
| prompt-diff | Prompt Diff Viewer | client-side diff |
| sse-viewer | SSE / Streaming Response Viewer | client parser |
| mcp-config-gen | MCP Server Config Generator | form → JSON |
| mcp-tool-validator | MCP Tool Definition Validator | schema validation |
| anthropic-xml | Anthropic XML Tag Converter | UI |
| embedding-dim-table | Embedding Dimension Reference | static |
| rag-chunk-estimator | RAG Chunk Size Estimator | tokenizer + math |
| rate-limit-calc | Rate Limit / TPM Calculator | math |

### Category B: General utilities (10 tools)

| Slug | Name |
|---|---|
| json-format | JSON Formatter / Minifier / Validator |
| json-yaml | JSON ↔ YAML |
| json-csv | JSON ↔ CSV |
| jsonpath | JSONPath Playground |
| regex | Regex Tester (with explanation) |
| base64 | Base64 Encode / Decode |
| url-encode | URL Encode / Decode |
| uuid | UUID Generator (v4 / v7) |
| timestamp | Unix Timestamp Converter |
| jwt | JWT Decoder |

### Excluded (do NOT build in V1)

- ❌ "Run prompt across N models" — needs backend or BYOK; defer to phase 3
- ❌ "Regex → natural-language explanation (LLM)" — same constraint
- ❌ Color picker, image utilities, QR code — generic, dilutes AI focus
- ❌ User accounts / saved snippets — breaks pure-static
- ❌ Live AI playground — not static-compatible

## Per-tool page structure

Every tool page (`/tools/<slug>/`) follows this layout:

```
H1: tool name + one-sentence purpose
Hero: one-paragraph description of what the tool does and what input it expects

[Interactive Island]
  Top half-screen on desktop, full-width on mobile.
  React island for stateful tools, Astro component for stateless transforms.
  All computation client-side via WASM/JS libraries.

H2: How it works
  200–300 words explaining the underlying concept (e.g., what BPE
  tokenization is, why chat formats differ across providers). Plain English.

H2: Examples
  3–5 worked examples with input → output blocks.

H2: FAQ
  5–8 common questions, each with a 1–3 sentence answer.

H2: Common pitfalls
  Bullet list of mistakes the tool helps avoid.

H2: Related tools
  3–5 internal links to sibling tools.

H2: In your code
  npm/pip code snippet showing the equivalent library call.
  Where appropriate, contextual affiliate mention
  (e.g., "Or use OpenRouter to swap providers without rewriting").

Footer: LAST_REVIEWED date + data source citation
```

Target: 800–1200 words SEO content per page, positioned beneath the interactive area so users see the tool first.

## Site architecture

```
/                              # Homepage: category grid + featured tools + recent updates
/tools/<slug>/                 # 35 tool pages (per-entity SEO main body)
/tokens/                       # AI category landing
/cost/
/format/
/schema/
/prompt/
/mcp/
/json/                         # General utility category landing
/regex/
/encoding/
/compare/<a>-vs-<b>/           # ~8 model/format comparison pages
/guides/<topic>/               # ~10 use-case longform pages
/about/
/privacy/
/terms/
/404/
/rss.xml
/sitemap.xml
```

Page count at launch: 35 tools + 9 category indexes + 8 compare + 10 guides + 4 compliance + index = **~67 pages**. Above the 50-page AdSense floor; positioned for Mediavine's 50k-session threshold once traffic builds.

### Compare pages (launch-day list)

- gpt-4o-vs-claude-3-7-sonnet
- gpt-5-vs-claude-3-7-opus
- gemini-2-vs-claude-3-7-sonnet
- json-vs-yaml-for-llm-prompts
- openai-function-calling-vs-anthropic-tools
- openrouter-vs-direct-api
- bedrock-vs-anthropic-direct
- vercel-ai-sdk-vs-langchain

### Guides (launch list)

- how-to-count-tokens-for-claude
- how-to-estimate-llm-monthly-cost
- migrate-openai-to-anthropic
- mcp-server-quick-start
- prompt-engineering-checklist
- json-schema-for-tool-calling
- handling-llm-rate-limits
- streaming-responses-explained
- choosing-context-window-size
- rag-chunking-strategies

## Tech stack

Same as user's existing game-tracker pattern.

- **Framework:** Astro 5 + React 19 (islands only) + Tailwind v4 (`@theme` blocks + `color-mix(in oklab)`)
- **Path alias:** `@/*` (TS strict mode)
- **Integrations:** `@astrojs/sitemap`, `@astrojs/mdx`, `@astrojs/react`
- **Deploy:** Cloudflare Pages auto-deploy on push to `main`
- **Analytics:** Cloudflare Web Analytics (free, adblock-resistant)

### WASM / JS libraries (candidate list — verify exact package + version during scaffold)

| Purpose | Candidate | Notes |
|---|---|---|
| GPT-family tokenization | `js-tiktoken` | Pure JS |
| Anthropic tokenization | `@anthropic-ai/tokenizer` or equivalent | Verify package name; flag accuracy caveat to users |
| YAML | `yaml` (eemeli/yaml) | Established |
| CSV | `papaparse` | Browser-tested |
| JSONPath | `jsonpath-plus` | |
| Schema generation | `quicktype-core` | Powers Pydantic/TS → schema |
| Regex (PCRE-ish) | `xregexp` | `re2js` fallback if WASM size acceptable |
| JSON validation | `ajv` | Standard JSON Schema validator |
| JWT decode | `jose` (decode-only) | No verification UI in V1 |
| Diff | `diff` (kpdecker/jsdiff) | |

### Data layer

```
src/data/
  models.ts          # { id, provider, contextTokens, inputPrice, outputPrice,
                     #   capabilities: { multimodal, json_mode, tool_calling, ... },
                     #   embeddingDim, lastReviewed, source }
  providers.ts       # { id, name, baseUrl, affiliateUrl, docsUrl }
  tools.ts           # { slug, name, category, oneLiner, lastReviewed }
  categories.ts      # AI + utility categories with descriptions
  compare-pairs.ts   # which models/concepts to compare on /compare/* pages
```

Each data file declares its own `LAST_REVIEWED`; the footer aggregates and surfaces the OLDEST date as a freshness signal — same pattern as the game-tracker template.

## Monetization

| Stage | Trigger | Action |
|---|---|---|
| 0 (launch) | day 0 | No banner ads. Embed contextual affiliate cards on relevant tool pages: cost calc → OpenRouter, MCP config → Anthropic Console, schema converters → Pydantic AI / Instructor, multi-model compare → OpenRouter aggregator. |
| 1 (Carbon Ads) | 1k MAU | GitHub Sponsors entry; Carbon Ads (developer-friendly, mostly adblock-immune). |
| 2 (Sponsorships) | 10k MAU | Vertical-exclusive sponsorships: Cursor / Helicone / Langfuse / Portkey each take one category page (e.g., Helicone sponsors `/cost/`). |

Hard rules:
- No AdSense (banner ads ignored by adblock-heavy audience)
- No newsletter popup, no GDPR cookie banner unless legally required for affiliate flow
- Affiliate links always disclosed inline ("affiliate" badge near the link)

## Differentiation audit

vs **it-tools.tech**:
- Single-SPA at one URL; thin per-tool content. Promptyard = standalone Astro page per tool with 800–1200 words SEO content.
- Generalist (color, image, text, dev). Promptyard = AI specialist (25 of 35 tools).
- Vue blue/teal palette. Promptyard = cream/navy blueprint.

vs **10015.io / transform.tools**:
- Both generalist with stronger UI than it-tools but no AI focus.
- transform.tools is conversion-only; Promptyard adds calculation, validation, formatting, comparison.

vs **prior user projects** (RivalsLab, MapleAhead, Where Winds Meet):
- ✅ NOT yellow / amber / jade / cinnabar — using cream paper + navy ink
- ✅ NOT comic half-tone or hex grid — using technical drawing micro-grid + dimension annotations
- ✅ NOT condensed display sans (Anton) or game serif fonts — using Fraunces serif
- ✅ NOT game entity taxonomy (heroes/maps) — tool taxonomy
- ✅ NOT 84rem dense scannable layout — 72rem editorial layout (denser than text-blog, sparser than tier-list site)

## MVP / Phase 2 / Phase 3

- **MVP (first ship):** 35 tools + 9 category pages + 8 compare + 10 guides + 4 compliance + index = ~67 pages. Cloudflare Pages live. No ads; affiliate links inline.
- **Phase 2 (within 4 weeks):** expand to 50 tools (15 more, mostly AI); enable Carbon Ads; submit Search Console + Bing Webmaster Tools; build out compare-page coverage to 16.
- **Phase 3 (10k+ MAU):** approach vertical sponsors; consider adding BYOK-gated "live test" tools (regex explainer, prompt comparator) as opt-in features.

**Internal sequencing within MVP:** tools first (provide working examples for guides to reference), then category landings, then compare/guide pages last (depend on stable tool behavior).

## Risks / open questions

1. **Domain availability:** `promptyard.dev` is a working name, not verified. Check + register before locking on brand assets. Fallbacks: `promptyard.tools`, `tokenforge.dev`, or rename.
2. **Anthropic tokenizer accuracy:** the public `@anthropic-ai/tokenizer` package may not be byte-perfect to Anthropic's server-side tokenizer. If accuracy is critical, document "approximate" + link to Anthropic's `count_tokens` API endpoint as authoritative.
3. **Model pricing data freshness:** static price tables decay; need a clearly-owned monthly review process. Use `LAST_REVIEWED` per file + footer surface + GitHub Actions monthly issue.
4. **Affiliate program acceptance:** OpenRouter, Cursor, Anthropic, etc. have or once had referral programs but acceptance criteria may have shifted. Apply early.
5. **It-tools as competitor:** open source. If Promptyard validates the AI angle, maintainers could add similar tools. Mitigation: editorial / SEO-content moat that single-SPA architectures can't easily replicate.

## Anti-patterns to avoid

- ❌ Don't ship AdSense banners — adblock 50–70%; ads alienate without revenue
- ❌ Don't add a "ChatGPT alternative" or "free LLM" angle — wrong audience, attracts hobbyists not buyers
- ❌ Don't add login / accounts / saved snippets in V1 — breaks pure-static
- ❌ Don't reuse a prior project's palette / motif / font pairing
- ❌ Don't add color picker / image utilities to "be more useful" — dilutes AI specialist positioning
- ❌ Don't apply for AdSense — pursue Carbon Ads + sponsorships instead
- ❌ Don't ship more than 35 tools at MVP — content depth matters more than count
