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
