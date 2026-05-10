import { useMemo, useState } from 'react';
import { encodingForModel, type TiktokenModel } from 'js-tiktoken';

interface ModelOption {
  id: TiktokenModel;
  label: string;
  family: string;
  contextWindow: number;
}

const MODEL_OPTIONS: ModelOption[] = [
  { id: 'gpt-4o', label: 'GPT-4o', family: 'OpenAI · o200k_base', contextWindow: 128000 },
  { id: 'gpt-4o-mini', label: 'GPT-4o mini', family: 'OpenAI · o200k_base', contextWindow: 128000 },
  { id: 'gpt-4', label: 'GPT-4', family: 'OpenAI · cl100k_base', contextWindow: 8192 },
  { id: 'gpt-4-turbo', label: 'GPT-4 Turbo', family: 'OpenAI · cl100k_base', contextWindow: 128000 },
  { id: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo', family: 'OpenAI · cl100k_base', contextWindow: 16385 },
];

const SAMPLE = `The quick brown fox jumps over the lazy dog. 🦊
你好，世界
function hello(name: string) { return \`hi, \${name}\`; }`;

export default function TokenCounter() {
  const [text, setText] = useState(SAMPLE);
  const [modelId, setModelId] = useState<TiktokenModel>('gpt-4o');

  const model = MODEL_OPTIONS.find((m) => m.id === modelId)!;

  const result = useMemo(() => {
    if (!text) return { tokens: [] as number[], decoded: [] as string[], error: '' };
    try {
      const enc = encodingForModel(modelId);
      const tokens = enc.encode(text);
      const decoded = tokens.map((id) => enc.decode([id]));
      return { tokens, decoded, error: '' };
    } catch (err) {
      return { tokens: [], decoded: [], error: (err as Error).message };
    }
  }, [text, modelId]);

  const tokenCount = result.tokens.length;
  const charCount = text.length;
  const ratio = charCount > 0 && tokenCount > 0 ? (charCount / tokenCount).toFixed(2) : '—';
  const contextPct = ((tokenCount / model.contextWindow) * 100).toFixed(1);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="space-y-2">
        <div className="flex items-baseline justify-between">
          <label htmlFor="text" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">
            Type or paste text
          </label>
          <span className="text-xs font-mono text-[color:var(--color-fg-dim)]">{charCount.toLocaleString()} chars</span>
        </div>
        <textarea
          id="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
          className="w-full h-72 panel p-3 font-mono text-sm leading-relaxed resize-y"
        />
        <div>
          <label htmlFor="model" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">
            Model
          </label>
          <select
            id="model"
            value={modelId}
            onChange={(e) => setModelId(e.target.value as TiktokenModel)}
            className="panel w-full px-3 py-2 font-mono text-sm bg-[color:var(--color-paper-50)]"
          >
            {MODEL_OPTIONS.map((m) => (
              <option key={m.id} value={m.id}>{m.label} — {m.family}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <span className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block">Result</span>
        <div className="panel p-4">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="font-mono text-4xl text-[color:var(--color-ink-900)]">{tokenCount.toLocaleString()}</span>
            <span className="font-mono text-base text-[color:var(--color-fg-muted)]">tokens</span>
            <span className="ml-auto text-xs font-mono text-[color:var(--color-fg-dim)]">{ratio} chars/token</span>
          </div>
          <div className="mt-3 text-sm text-[color:var(--color-fg-muted)]">
            Fills <span className="text-[color:var(--color-fg)] font-mono">{contextPct}%</span> of {model.label}'s {model.contextWindow.toLocaleString()}-token context window.
          </div>
          <div className="mt-2 h-2 rounded-sm overflow-hidden bg-[color:var(--color-bg-soft)]">
            <div className="h-full bg-[color:var(--color-accent-cyan-400)]" style={{ width: Math.min(100, Number(contextPct)) + '%' }} />
          </div>
        </div>

        <div className="panel p-3">
          <div className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] mb-1.5">Visualisation</div>
          <div className="font-mono text-sm leading-relaxed flex flex-wrap gap-1 max-h-72 overflow-auto">
            {result.decoded.length === 0 && (
              <span className="text-[color:var(--color-fg-dim)]">Tokens appear here once you type.</span>
            )}
            {result.decoded.slice(0, 400).map((piece, i) => (
              <span
                key={i}
                className="px-1.5 py-0.5 rounded-[3px]"
                style={{ background: i % 2 === 0 ? 'color-mix(in oklab, var(--color-accent-cyan-400) 15%, transparent)' : 'color-mix(in oklab, var(--color-paper-300) 50%, transparent)' }}
                title={`token #${i + 1} · id ${result.tokens[i]}`}
              >
                {piece.replace(/\n/g, '↵').replace(/ /g, '·')}
              </span>
            ))}
            {result.decoded.length > 400 && (
              <span className="text-[color:var(--color-fg-dim)] ml-2">…and {result.decoded.length - 400} more.</span>
            )}
          </div>
        </div>

        {result.error && (
          <div role="alert" className="panel p-3 border-[color:var(--color-signal-red-500)]">
            <p className="text-sm text-[color:var(--color-signal-red-600)]">{result.error}</p>
          </div>
        )}
      </div>
    </div>
  );
}
