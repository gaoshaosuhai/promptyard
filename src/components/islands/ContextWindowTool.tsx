import { useMemo, useState } from 'react';
import { encodingForModel, type TiktokenModel } from 'js-tiktoken';

interface ChatModel {
  id: string;            // app-side id
  label: string;
  provider: string;
  contextWindow: number; // total context tokens
  outputTokens: number;  // typical max output
  tokenizerModel: TiktokenModel | null; // mapping to a tiktoken model for in-browser counting; null = approximate
  approximate: boolean;  // true if we approximate tokens (non-OpenAI)
}

const MODELS: ChatModel[] = [
  { id: 'gpt-4o', label: 'GPT-4o', provider: 'OpenAI', contextWindow: 128000, outputTokens: 16384, tokenizerModel: 'gpt-4o', approximate: false },
  { id: 'gpt-4o-mini', label: 'GPT-4o mini', provider: 'OpenAI', contextWindow: 128000, outputTokens: 16384, tokenizerModel: 'gpt-4o-mini', approximate: false },
  { id: 'gpt-4-turbo', label: 'GPT-4 Turbo', provider: 'OpenAI', contextWindow: 128000, outputTokens: 4096, tokenizerModel: 'gpt-4-turbo', approximate: false },
  { id: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo', provider: 'OpenAI', contextWindow: 16385, outputTokens: 4096, tokenizerModel: 'gpt-3.5-turbo', approximate: false },
  { id: 'claude-3-7-sonnet', label: 'Claude 3.7 Sonnet', provider: 'Anthropic', contextWindow: 200000, outputTokens: 8192, tokenizerModel: 'gpt-4o', approximate: true },
  { id: 'claude-3-7-opus', label: 'Claude 3.7 Opus', provider: 'Anthropic', contextWindow: 200000, outputTokens: 8192, tokenizerModel: 'gpt-4o', approximate: true },
  { id: 'gemini-2-0-pro', label: 'Gemini 2.0 Pro', provider: 'Google', contextWindow: 2000000, outputTokens: 8192, tokenizerModel: 'gpt-4o', approximate: true },
  { id: 'gemini-2-0-flash', label: 'Gemini 2.0 Flash', provider: 'Google', contextWindow: 1000000, outputTokens: 8192, tokenizerModel: 'gpt-4o', approximate: true },
];

export default function ContextWindowTool() {
  const [text, setText] = useState('');
  const [modelId, setModelId] = useState<string>('gpt-4o');
  const [reservedOutput, setReservedOutput] = useState(2048);

  const model = MODELS.find((m) => m.id === modelId)!;

  const tokens = useMemo(() => {
    if (!text || !model.tokenizerModel) return 0;
    try {
      return encodingForModel(model.tokenizerModel).encode(text).length;
    } catch {
      return 0;
    }
  }, [text, model.tokenizerModel]);

  const usedPct = Math.min(100, (tokens / model.contextWindow) * 100);
  const reservedPct = Math.min(100 - usedPct, (reservedOutput / model.contextWindow) * 100);
  const remaining = model.contextWindow - tokens - reservedOutput;
  const fits = remaining >= 0;
  const remainingForInput = model.contextWindow - reservedOutput;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <label htmlFor="cw-model" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">
            Model
          </label>
          <select
            id="cw-model"
            value={modelId}
            onChange={(e) => setModelId(e.target.value)}
            className="panel w-full px-3 py-2 font-mono text-sm bg-[color:var(--color-paper-50)]"
          >
            {MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label} — {m.contextWindow.toLocaleString()} ctx
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="cw-output" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">
            Reserved output tokens
          </label>
          <input
            id="cw-output"
            type="number"
            min={0}
            max={model.outputTokens}
            step={256}
            value={reservedOutput}
            onChange={(e) => setReservedOutput(Math.max(0, Number(e.target.value) || 0))}
            className="panel w-full px-3 py-2 font-mono text-sm bg-[color:var(--color-paper-50)]"
          />
          <div className="mt-1 text-xs font-mono text-[color:var(--color-fg-dim)]">
            Max output for this model: {model.outputTokens.toLocaleString()}
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="cw-text" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">
          Input text
        </label>
        <textarea
          id="cw-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste your prompt + context here…"
          spellCheck={false}
          className="w-full h-80 panel p-3 font-mono text-sm leading-relaxed resize-y"
        />
      </div>

      <div className="panel p-4 space-y-3">
        <div className="flex items-baseline justify-between gap-3 flex-wrap">
          <div>
            <div className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">Input usage</div>
            <div className="font-mono text-2xl text-[color:var(--color-ink-900)]">
              {tokens.toLocaleString()} <span className="text-base text-[color:var(--color-fg-muted)]">/ {model.contextWindow.toLocaleString()}</span>
            </div>
          </div>
          <div className={'text-sm font-mono ' + (fits ? 'text-[color:var(--color-accent-cyan-500)]' : 'text-[color:var(--color-signal-red-500)]')}>
            {fits
              ? `${remaining.toLocaleString()} tokens free after reserve`
              : `Over budget by ${Math.abs(remaining).toLocaleString()} tokens`}
          </div>
        </div>

        <div className="h-3 w-full rounded-sm overflow-hidden bg-[color:var(--color-bg-soft)] flex">
          <div className="h-full bg-[color:var(--color-accent-cyan-400)]" style={{ width: usedPct + '%' }} aria-label="Input tokens" />
          <div className="h-full bg-[color:var(--color-paper-300)]" style={{ width: reservedPct + '%' }} aria-label="Reserved output" />
        </div>
        <div className="flex flex-wrap gap-3 text-xs font-mono text-[color:var(--color-fg-muted)]">
          <span><span className="inline-block w-3 h-3 align-middle mr-1 bg-[color:var(--color-accent-cyan-400)]"></span>Input ({usedPct.toFixed(1)}%)</span>
          <span><span className="inline-block w-3 h-3 align-middle mr-1 bg-[color:var(--color-paper-300)]"></span>Reserved output ({reservedPct.toFixed(1)}%)</span>
          <span className="ml-auto text-[color:var(--color-fg-dim)]">
            Max input that fits: {remainingForInput.toLocaleString()} tokens
          </span>
        </div>
      </div>

      {model.approximate && (
        <div role="note" className="panel p-3 text-xs font-mono text-[color:var(--color-fg-muted)]">
          Note: <span className="text-[color:var(--color-fg)]">{model.label}</span> uses a tokenizer not publicly available in JS.
          We approximate by counting with OpenAI's o200k tokenizer — usually within ~10% of the real number, but verify with the provider's <code>count_tokens</code> API for production sizing.
        </div>
      )}
    </div>
  );
}
