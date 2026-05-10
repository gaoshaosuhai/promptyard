// LLM provider registry. Powers cost / format / pricing tools.

export const LAST_REVIEWED = '2026-05-10';

export interface Provider {
  id: string;             // canonical id, e.g. 'openai', 'anthropic'
  name: string;           // display name
  baseUrl: string;        // public API base URL
  docsUrl: string;        // public docs entry point
  affiliateUrl: string;   // referral URL when user clicks "sign up" affiliate cards. Empty if no program.
}

export const PROVIDERS: Provider[] = [
  {
    id: 'openai',
    name: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    docsUrl: 'https://platform.openai.com/docs',
    affiliateUrl: '',
  },
  {
    id: 'anthropic',
    name: 'Anthropic',
    baseUrl: 'https://api.anthropic.com/v1',
    docsUrl: 'https://docs.anthropic.com',
    affiliateUrl: '',
  },
  {
    id: 'google',
    name: 'Google AI',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    docsUrl: 'https://ai.google.dev/docs',
    affiliateUrl: '',
  },
  {
    id: 'mistral',
    name: 'Mistral',
    baseUrl: 'https://api.mistral.ai/v1',
    docsUrl: 'https://docs.mistral.ai',
    affiliateUrl: '',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com',
    docsUrl: 'https://api-docs.deepseek.com',
    affiliateUrl: '',
  },
];

export function getProvider(id: string): Provider | undefined {
  return PROVIDERS.find((p) => p.id === id);
}
