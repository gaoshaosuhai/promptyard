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

export const MODELS: Model[] = [];

export function getModel(id: string): Model | undefined {
  return MODELS.find((m) => m.id === id);
}
