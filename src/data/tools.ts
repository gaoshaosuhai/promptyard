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
  {
    slug: 'token-multi-compare',
    name: 'Multi-model Token Compare',
    oneLiner: 'Side-by-side token counts for the same input across GPT-4o, GPT-4 Turbo, GPT-3.5, Claude, Gemini.',
    category: 'tokens',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['tokens', 'comparison', 'tiktoken'],
  },
  {
    slug: 'context-window',
    name: 'Context Window Calculator',
    oneLiner: 'Pick a model, paste your prompt, see how much context you have left after reserving output tokens.',
    category: 'tokens',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['tokens', 'context', 'planning'],
  },
  {
    slug: 'rag-chunk-estimator',
    name: 'RAG Chunk Estimator',
    oneLiner: 'Estimate chunk count and embedding token spend from chunk size + overlap + corpus size.',
    category: 'tokens',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['rag', 'embedding', 'chunking'],
  },
  {
    slug: 'embedding-dim-table',
    name: 'Embedding Dimension Reference',
    oneLiner: 'Reference table of embedding model output dimensions, max input tokens, and pricing.',
    category: 'tokens',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['embedding', 'reference'],
  },
  {
    slug: 'llm-pricing-table',
    name: 'LLM Pricing Comparison',
    oneLiner: 'List-price reference for chat-model APIs across major providers, sortable and reviewed monthly.',
    category: 'cost',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['cost', 'pricing', 'reference'],
  },
  {
    slug: 'llm-capability-matrix',
    name: 'LLM Capability Matrix',
    oneLiner: 'Which frontier models support multimodal, vision, audio, JSON mode, and tool calling.',
    category: 'cost',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['capabilities', 'reference'],
  },
  {
    slug: 'llm-cost-single',
    name: 'Per-call LLM Cost Calculator',
    oneLiner: 'Pick a model, paste your prompt, set expected output length, see the per-call cost.',
    category: 'cost',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['cost', 'calculator'],
  },
  {
    slug: 'llm-cost-monthly',
    name: 'Monthly LLM Cost Estimator',
    oneLiner: 'Plug in daily request volume + average token sizes, see monthly spend per model side-by-side.',
    category: 'cost',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['cost', 'budgeting', 'planning'],
  },
  {
    slug: 'rate-limit-calc',
    name: 'Rate Limit / TPM Calculator',
    oneLiner: 'Sanity-check whether your traffic stays within RPM and TPM ceilings for a given model and tier.',
    category: 'cost',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['rate-limit', 'tpm', 'rpm'],
  },
  {
    slug: 'message-format-convert',
    name: 'Chat Message Format Converter',
    oneLiner: 'OpenAI ↔ Anthropic ↔ Gemini message format conversion. Paste one shape, get the other two.',
    category: 'format',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['format', 'migration', 'multi-provider'],
  },
  {
    slug: 'sse-viewer',
    name: 'SSE / Streaming Response Viewer',
    oneLiner: 'Parse raw SSE bytes from any LLM streaming endpoint into events with reconstructed text.',
    category: 'format',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['sse', 'streaming', 'debug'],
  },
  {
    slug: 'anthropic-xml',
    name: 'Anthropic XML Prompt Builder',
    oneLiner: 'Compose a Claude prompt as ordered XML-tagged sections — instructions, context, examples.',
    category: 'format',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['anthropic', 'prompt', 'xml'],
  },
  {
    slug: 'schema-to-openai-fn',
    name: 'JSON Schema → OpenAI Function',
    oneLiner: 'Wrap a JSON Schema as an OpenAI tool definition with optional strict mode.',
    category: 'schema',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['schema', 'tool-calling', 'openai'],
  },
  {
    slug: 'schema-to-anthropic-tool',
    name: 'JSON Schema → Anthropic Tool',
    oneLiner: 'Wrap a JSON Schema as an Anthropic tool definition for the messages API.',
    category: 'schema',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['schema', 'tool-calling', 'anthropic'],
  },
  {
    slug: 'openapi-to-tools',
    name: 'OpenAPI → Tool Definitions',
    oneLiner: 'Extract tool definitions from an OpenAPI 3.x spec for OpenAI or Anthropic.',
    category: 'schema',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['openapi', 'tool-calling', 'agents'],
  },
  {
    slug: 'prompt-builder',
    name: 'Prompt Template Builder',
    oneLiner: 'Compose a prompt with named variables, see the rendered output side-by-side.',
    category: 'prompt',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['prompt', 'template'],
  },
  {
    slug: 'prompt-diff',
    name: 'Prompt Diff Viewer',
    oneLiner: 'Side-by-side line-level diff for two prompt variants — see exactly what changed.',
    category: 'prompt',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['prompt', 'diff'],
  },
  {
    slug: 'prompt-analyzer',
    name: 'System Prompt Analyzer',
    oneLiner: 'Static analysis catching common prompt anti-patterns and surfacing token counts.',
    category: 'prompt',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['prompt', 'analysis'],
  },
  {
    slug: 'few-shot-formatter',
    name: 'Few-shot Examples Formatter',
    oneLiner: 'Drop input/output pairs, get them rendered as XML, Q&A, JSON, or markdown few-shot blocks.',
    category: 'prompt',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['prompt', 'few-shot'],
  },
  {
    slug: 'mcp-config-gen',
    name: 'MCP Server Config Generator',
    oneLiner: 'Build the JSON entry for Claude Desktop or project-local .mcp.json — server name, command, args, env.',
    category: 'mcp',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['mcp', 'config', 'claude'],
  },
  {
    slug: 'mcp-tool-validator',
    name: 'MCP Tool Definition Validator',
    oneLiner: 'Validate an MCP tool definition against required fields, name format, schema shape, and conventions.',
    category: 'mcp',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['mcp', 'validation'],
  },
  {
    slug: 'json-format',
    name: 'JSON Formatter / Minifier / Validator',
    oneLiner: 'Pretty-print, minify, or validate JSON. Strict spec — catches trailing commas, unquoted keys, comments at the source.',
    category: 'json',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['json', 'format'],
  },
  {
    slug: 'json-yaml',
    name: 'JSON ↔ YAML',
    oneLiner: 'Convert between JSON and YAML losslessly, preserving scalar types and structure.',
    category: 'json',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['json', 'yaml'],
  },
  {
    slug: 'json-csv',
    name: 'JSON ↔ CSV',
    oneLiner: 'Convert between flat JSON arrays and CSV / TSV — RFC 4180 quoting via PapaParse.',
    category: 'json',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['json', 'csv', 'tsv'],
  },
  {
    slug: 'jsonpath',
    name: 'JSONPath Playground',
    oneLiner: 'Test JSONPath queries against a sample document — recursive descent, filters, wildcards.',
    category: 'json',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['json', 'jsonpath'],
  },
  {
    slug: 'regex',
    name: 'Regex Tester',
    oneLiner: 'JavaScript-flavour regex tester with live highlighting, capture groups, and flag toggles.',
    category: 'regex',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['regex', 'pattern'],
  },
  {
    slug: 'url-encode',
    name: 'URL Encode / Decode',
    oneLiner: 'URL encode / decode with three variants: encodeURIComponent, encodeURI, and form-urlencoded.',
    category: 'encoding',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['url', 'encoding'],
  },
  {
    slug: 'uuid',
    name: 'UUID Generator (v4 / v7)',
    oneLiner: 'Generate UUID v4 (random) or v7 (time-ordered). Bulk regenerate up to 100 at once.',
    category: 'encoding',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['uuid', 'identifier'],
  },
  {
    slug: 'timestamp',
    name: 'Unix Timestamp Converter',
    oneLiner: 'Convert between unix timestamps (seconds or ms) and human dates (ISO, RFC, local).',
    category: 'encoding',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['unix', 'timestamp', 'date'],
  },
  {
    slug: 'jwt',
    name: 'JWT Decoder',
    oneLiner: 'Decode JWT header and payload, see expiration status. No signature verification.',
    category: 'encoding',
    status: 'live',
    lastReviewed: '2026-05-10',
    tags: ['jwt', 'auth', 'decode'],
  },
];

export function toolsByCategory(categorySlug: string): Tool[] {
  return TOOLS.filter((t) => t.category === categorySlug && t.status === 'live');
}

export function getTool(slug: string): Tool | undefined {
  return TOOLS.find((t) => t.slug === slug);
}
