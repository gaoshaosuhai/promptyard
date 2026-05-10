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
