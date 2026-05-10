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

export const COMPARE_PAIRS: ComparePair[] = [
  {
    slug: 'gpt-4o-vs-claude-3-7-sonnet',
    title: 'GPT-4o vs Claude 3.7 Sonnet',
    leftId: 'gpt-4o',
    rightId: 'claude-3-7-sonnet',
    kind: 'model',
    oneLiner: "Pricing, context window, capabilities, and the workloads each is best at.",
  },
  {
    slug: 'openai-function-calling-vs-anthropic-tools',
    title: 'OpenAI Function Calling vs Anthropic Tools',
    leftId: 'openai',
    rightId: 'anthropic',
    kind: 'concept',
    oneLiner: "How the two leading tool-calling APIs differ in shape, semantics, and ergonomics.",
  },
  {
    slug: 'openrouter-vs-direct-api',
    title: 'OpenRouter vs Direct Provider APIs',
    leftId: 'openrouter',
    rightId: 'direct',
    kind: 'concept',
    oneLiner: "When the aggregator is worth it, when it isn't, and what it costs you.",
  },
  {
    slug: 'vercel-ai-sdk-vs-langchain',
    title: 'Vercel AI SDK vs LangChain',
    leftId: 'vercel-ai-sdk',
    rightId: 'langchain',
    kind: 'concept',
    oneLiner: "Two TypeScript libraries for building LLM apps. They optimise for different things.",
  },
];

export function getComparePair(slug: string): ComparePair | undefined {
  return COMPARE_PAIRS.find((p) => p.slug === slug);
}
