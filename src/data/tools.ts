// Tool registry — each entry corresponds to a /tools/<slug>/ page.
// Populated incrementally by phases 02–09 (Phase 1 ships an empty array
// so categories pages render with "Tools coming soon" markers).

export const LAST_REVIEWED = '2026-05-10';

export interface LibraryRef {
  name: string;        // package name (e.g., "js-tiktoken")
  language: 'js' | 'python' | 'go' | 'rust';
  url: string;         // npm / pypi / pkg.go.dev / crates.io page
  install: string;     // install command (e.g., "npm i js-tiktoken")
  example: string;     // small code snippet showing equivalent usage
}

export interface Tool {
  slug: string;             // URL slug, used in /tools/<slug>/
  name: string;             // display name
  oneLiner: string;         // single-sentence purpose
  category: string;         // matches Category.slug
  status: 'live' | 'planned';
  lastReviewed: string;     // ISO date — the page's content review timestamp
  tags?: string[];          // free-form tags surfaced on category pages
  related?: string[];       // explicit related-tool slugs (overrides category-based recs)
  libraryRefs?: LibraryRef[]; // populates the "In your code" section
}

export const TOOLS: Tool[] = [
  {
    slug: 'base64',
    name: 'Base64 Encode / Decode',
    oneLiner: 'UTF-8 safe encode and decode that round-trips emoji, CJK, and URL-safe variants.',
    category: 'encoding',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['encoding', 'utf-8', 'rfc-4648'],
  },
  {
    slug: 'token-counter',
    name: 'Token Counter',
    oneLiner: 'Count tokens for GPT-4o, GPT-4, GPT-3.5 and more — tokenizer-exact, runs in your browser.',
    category: 'tokens',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['tokens', 'tiktoken', 'openai'],
  },
];

export function toolsByCategory(categorySlug: string): Tool[] {
  return TOOLS.filter((t) => t.category === categorySlug && t.status === 'live');
}

export function getTool(slug: string): Tool | undefined {
  return TOOLS.find((t) => t.slug === slug);
}
