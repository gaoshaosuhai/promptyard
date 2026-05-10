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
