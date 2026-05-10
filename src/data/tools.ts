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
