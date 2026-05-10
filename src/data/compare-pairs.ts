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
