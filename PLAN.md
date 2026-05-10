# Promptyard Implementation Roadmap

This is the index for staged implementation. The DESIGN.md spec covers a 67-page site that's too large for a single plan — broken into 12 phase plans. Each phase ships working, testable software on its own.

Detailed task-by-task plans live in `plans/`. Phases are written one at a time; only the current one is fully detailed.

| # | Phase | File | Status |
|---|---|---|---|
| 01 | Foundation & skeleton | [`plans/01-foundation.md`](plans/01-foundation.md) | done (tag `phase-01-done`) |
| 02 | Per-tool page template + 2 reference tools | (executed inline; tag `phase-02-done`) | done |
| 03 | `/tokens/` category — 4 tools (token-visualizer consolidated into token-counter) | (executed inline; tag `phase-03-done`) | done |
| 04 | `/cost/` category — 5 tools | (executed inline; tag `phase-04-done`) | done |
| 05 | `/format/` category — 3 tools | (executed inline; tag `phase-05-done`) | done |
| 06 | `/schema/` category — 3 tools (pydantic + ts deferred to 06b) | (executed inline; tag `phase-06-done`) | done |
| 06b | `/schema/` — pydantic + TS interface converters | `plans/06b-schema-codegen.md` | sketch |
| 07 | `/prompt/` category — 4 tools | (executed inline; tag `phase-07-done`) | done |
| 08 | `/mcp/` category — 2 tools | (executed inline; tag `phase-08-done`) | done |
| 09 | General utilities — 9 tools (json-format, json-yaml, json-csv, jsonpath, regex, url-encode, uuid, timestamp, jwt) | (executed inline; tag `phase-09-done`) | done |
| 10 | Compare pages — 4 of 8 (high-priority) shipped: gpt-4o-vs-claude-3-7-sonnet, openai-fn-calling-vs-anthropic-tools, openrouter-vs-direct-api, vercel-ai-sdk-vs-langchain | (executed inline; tag `phase-10-done`) | done (4 of 8) |
| 10b | Compare pages — remaining 4: gpt-5-vs-claude-3-7-opus, gemini-2-vs-claude-3-7-sonnet, json-vs-yaml-for-llm-prompts, bedrock-vs-anthropic-direct | `plans/10b-more-compares.md` | sketch |
| 11 | Guides — 10 use-case longform pages | `plans/11-guides.md` | sketch |
| 12 | Launch ops — domain, prod CF Pages, Search Console | `plans/12-launch-ops.md` | sketch |

## Phase outputs

| # | Pages added | Cumulative pages | Cumulative tools |
|---|---|---|---|
| 01 | 5 (home + 4 compliance + rss/sitemap) | 5 | 0 |
| 02 | 2 tool pages + 9 category landings + `/tools/` index | 17 | 2 |
| 03 | 5 token tools | 22 | 7 |
| 04 | 5 cost tools | 27 | 12 |
| 05 | 3 format tools | 30 | 15 |
| 06 | 5 schema tools | 35 | 20 |
| 07 | 4 prompt tools | 39 | 24 |
| 08 | 2 mcp tools | 41 | 26 |
| 09 | 10 utility tools | 51 | 36 |
| 10 | 8 compare pages | 59 | 36 |
| 11 | 10 guide pages | 69 | 36 |
| 12 | (launch ops, no new pages) | 69 | 36 |

Note: Phase 02 pulled the 9 category landing pages forward from their respective tool phases — once the homepage links to them, they need to exist. They render a "Tools coming soon" empty-state until the relevant phase populates the registry.

(Tool count of 36 includes one extra utility — phase plans may consolidate. DESIGN.md target is 35; the plan can drop one utility orphan if needed.)

## Sequencing notes

- **Phase 01 (foundation)** must complete before any other phase — provides layout, palette, deploy.
- **Phase 02 (template)** must complete before phases 03–09 — locks the per-tool page anatomy.
- **Phases 03–09 (tools)** are independent of each other — could parallelize across worktrees, but recommended sequential to keep visual / interaction patterns consistent.
- **Phase 10 (compare)** depends on 03–09 — needs the data files populated.
- **Phase 11 (guides)** depends on 03–09 — guides reference tool pages.
- **Phase 12 (launch ops)** is last — domain + CF Pages prod + sitemap submission.

## Done definition (per phase)

A phase is done when:
- All checkboxes in the phase plan are checked.
- `npm run build` succeeds with zero TypeScript errors.
- `npm run typecheck` clean.
- All new pages render in `npm run dev` without console errors.
- A commit exists for each task (frequent commits are part of the discipline).
- The cumulative page-count column above matches the dist output.
