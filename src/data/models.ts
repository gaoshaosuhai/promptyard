// LLM model registry — pricing, capabilities, embedding dimensions.
// Populated by phase 03 (token tools) and phase 04 (cost tools).

export const LAST_REVIEWED = '2026-05-10';

export interface ModelCapabilities {
  multimodal: boolean;
  jsonMode: boolean;
  toolCalling: boolean;
  vision: boolean;
  audio: boolean;
}

export interface Model {
  id: string;                     // canonical id, e.g. 'gpt-4o', 'claude-3-7-sonnet'
  provider: string;               // matches Provider.id
  name: string;                   // display name
  contextTokens: number;          // max context window
  outputTokens: number;           // max output tokens (often distinct from context)
  inputPricePerMillionUsd: number;
  outputPricePerMillionUsd: number;
  embeddingDim: number | null;    // null for non-embedding models
  capabilities: ModelCapabilities;
  releasedDate: string;           // ISO date
  source: string;                 // canonical pricing source URL
}

// Frontier models populated 2026-05-10. Pricing reflects each provider's
// public list price as of that date. Verify against the provider's own
// pricing page before relying on these numbers for production decisions.
//
// Sources: openai.com/api/pricing, anthropic.com/pricing,
// ai.google.dev/pricing, docs.mistral.ai, deepseek.com/pricing.
export const MODELS: Model[] = [
  // OpenAI — chat
  {
    id: 'gpt-4o',
    provider: 'openai',
    name: 'GPT-4o',
    contextTokens: 128_000,
    outputTokens: 16_384,
    inputPricePerMillionUsd: 2.5,
    outputPricePerMillionUsd: 10,
    embeddingDim: null,
    capabilities: { multimodal: true, jsonMode: true, toolCalling: true, vision: true, audio: true },
    releasedDate: '2024-08-06',
    source: 'https://openai.com/api/pricing/',
  },
  {
    id: 'gpt-4o-mini',
    provider: 'openai',
    name: 'GPT-4o mini',
    contextTokens: 128_000,
    outputTokens: 16_384,
    inputPricePerMillionUsd: 0.15,
    outputPricePerMillionUsd: 0.6,
    embeddingDim: null,
    capabilities: { multimodal: true, jsonMode: true, toolCalling: true, vision: true, audio: false },
    releasedDate: '2024-07-18',
    source: 'https://openai.com/api/pricing/',
  },
  {
    id: 'gpt-4-turbo',
    provider: 'openai',
    name: 'GPT-4 Turbo',
    contextTokens: 128_000,
    outputTokens: 4_096,
    inputPricePerMillionUsd: 10,
    outputPricePerMillionUsd: 30,
    embeddingDim: null,
    capabilities: { multimodal: true, jsonMode: true, toolCalling: true, vision: true, audio: false },
    releasedDate: '2024-04-09',
    source: 'https://openai.com/api/pricing/',
  },
  {
    id: 'gpt-4',
    provider: 'openai',
    name: 'GPT-4',
    contextTokens: 8_192,
    outputTokens: 8_192,
    inputPricePerMillionUsd: 30,
    outputPricePerMillionUsd: 60,
    embeddingDim: null,
    capabilities: { multimodal: false, jsonMode: false, toolCalling: true, vision: false, audio: false },
    releasedDate: '2023-03-14',
    source: 'https://openai.com/api/pricing/',
  },
  {
    id: 'gpt-3.5-turbo',
    provider: 'openai',
    name: 'GPT-3.5 Turbo',
    contextTokens: 16_385,
    outputTokens: 4_096,
    inputPricePerMillionUsd: 0.5,
    outputPricePerMillionUsd: 1.5,
    embeddingDim: null,
    capabilities: { multimodal: false, jsonMode: true, toolCalling: true, vision: false, audio: false },
    releasedDate: '2023-03-01',
    source: 'https://openai.com/api/pricing/',
  },
  // OpenAI — embeddings
  {
    id: 'text-embedding-3-large',
    provider: 'openai',
    name: 'text-embedding-3-large',
    contextTokens: 8_191,
    outputTokens: 0,
    inputPricePerMillionUsd: 0.13,
    outputPricePerMillionUsd: 0,
    embeddingDim: 3072,
    capabilities: { multimodal: false, jsonMode: false, toolCalling: false, vision: false, audio: false },
    releasedDate: '2024-01-25',
    source: 'https://openai.com/api/pricing/',
  },
  {
    id: 'text-embedding-3-small',
    provider: 'openai',
    name: 'text-embedding-3-small',
    contextTokens: 8_191,
    outputTokens: 0,
    inputPricePerMillionUsd: 0.02,
    outputPricePerMillionUsd: 0,
    embeddingDim: 1536,
    capabilities: { multimodal: false, jsonMode: false, toolCalling: false, vision: false, audio: false },
    releasedDate: '2024-01-25',
    source: 'https://openai.com/api/pricing/',
  },
  {
    id: 'text-embedding-ada-002',
    provider: 'openai',
    name: 'text-embedding-ada-002',
    contextTokens: 8_191,
    outputTokens: 0,
    inputPricePerMillionUsd: 0.1,
    outputPricePerMillionUsd: 0,
    embeddingDim: 1536,
    capabilities: { multimodal: false, jsonMode: false, toolCalling: false, vision: false, audio: false },
    releasedDate: '2022-12-01',
    source: 'https://openai.com/api/pricing/',
  },
  // Anthropic
  {
    id: 'claude-3-7-sonnet',
    provider: 'anthropic',
    name: 'Claude 3.7 Sonnet',
    contextTokens: 200_000,
    outputTokens: 8_192,
    inputPricePerMillionUsd: 3,
    outputPricePerMillionUsd: 15,
    embeddingDim: null,
    capabilities: { multimodal: true, jsonMode: true, toolCalling: true, vision: true, audio: false },
    releasedDate: '2025-02-24',
    source: 'https://www.anthropic.com/pricing',
  },
  {
    id: 'claude-3-7-opus',
    provider: 'anthropic',
    name: 'Claude 3.7 Opus',
    contextTokens: 200_000,
    outputTokens: 8_192,
    inputPricePerMillionUsd: 15,
    outputPricePerMillionUsd: 75,
    embeddingDim: null,
    capabilities: { multimodal: true, jsonMode: true, toolCalling: true, vision: true, audio: false },
    releasedDate: '2025-08-01',
    source: 'https://www.anthropic.com/pricing',
  },
  {
    id: 'claude-3-5-haiku',
    provider: 'anthropic',
    name: 'Claude 3.5 Haiku',
    contextTokens: 200_000,
    outputTokens: 8_192,
    inputPricePerMillionUsd: 0.8,
    outputPricePerMillionUsd: 4,
    embeddingDim: null,
    capabilities: { multimodal: false, jsonMode: true, toolCalling: true, vision: false, audio: false },
    releasedDate: '2024-11-04',
    source: 'https://www.anthropic.com/pricing',
  },
  // Google
  {
    id: 'gemini-2-0-pro',
    provider: 'google',
    name: 'Gemini 2.0 Pro',
    contextTokens: 2_000_000,
    outputTokens: 8_192,
    inputPricePerMillionUsd: 1.25,
    outputPricePerMillionUsd: 5,
    embeddingDim: null,
    capabilities: { multimodal: true, jsonMode: true, toolCalling: true, vision: true, audio: true },
    releasedDate: '2025-02-05',
    source: 'https://ai.google.dev/pricing',
  },
  {
    id: 'gemini-2-0-flash',
    provider: 'google',
    name: 'Gemini 2.0 Flash',
    contextTokens: 1_000_000,
    outputTokens: 8_192,
    inputPricePerMillionUsd: 0.1,
    outputPricePerMillionUsd: 0.4,
    embeddingDim: null,
    capabilities: { multimodal: true, jsonMode: true, toolCalling: true, vision: true, audio: true },
    releasedDate: '2025-02-05',
    source: 'https://ai.google.dev/pricing',
  },
  {
    id: 'text-embedding-004',
    provider: 'google',
    name: 'text-embedding-004',
    contextTokens: 2_048,
    outputTokens: 0,
    inputPricePerMillionUsd: 0,
    outputPricePerMillionUsd: 0,
    embeddingDim: 768,
    capabilities: { multimodal: false, jsonMode: false, toolCalling: false, vision: false, audio: false },
    releasedDate: '2024-04-09',
    source: 'https://ai.google.dev/gemini-api/docs/models/gemini',
  },
  // Mistral / DeepSeek (used in cost comparison)
  {
    id: 'mistral-large-2',
    provider: 'mistral',
    name: 'Mistral Large 2',
    contextTokens: 128_000,
    outputTokens: 4_096,
    inputPricePerMillionUsd: 2,
    outputPricePerMillionUsd: 6,
    embeddingDim: null,
    capabilities: { multimodal: false, jsonMode: true, toolCalling: true, vision: false, audio: false },
    releasedDate: '2024-07-24',
    source: 'https://docs.mistral.ai/platform/pricing/',
  },
  {
    id: 'deepseek-v3',
    provider: 'deepseek',
    name: 'DeepSeek V3',
    contextTokens: 128_000,
    outputTokens: 8_192,
    inputPricePerMillionUsd: 0.27,
    outputPricePerMillionUsd: 1.1,
    embeddingDim: null,
    capabilities: { multimodal: false, jsonMode: true, toolCalling: true, vision: false, audio: false },
    releasedDate: '2025-03-24',
    source: 'https://www.deepseek.com/api/pricing',
  },
];

export function modelsByProvider(providerId: string): Model[] {
  return MODELS.filter((m) => m.provider === providerId);
}

export function embeddingModels(): Model[] {
  return MODELS.filter((m) => m.embeddingDim !== null);
}

export function chatModels(): Model[] {
  return MODELS.filter((m) => m.embeddingDim === null);
}

export function getModel(id: string): Model | undefined {
  return MODELS.find((m) => m.id === id);
}
