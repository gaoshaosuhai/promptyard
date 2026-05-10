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
      // Decode each token id back to its string form for visualisation.
      const decoded = tokens.map((id) => enc.decode([id]));
      return { tokens, decoded, error: '' };
    } catch (err) {
      return { tokens: [], decoded: [], error: (err as Error).message };
    }
  }, [text, modelId]);

  const tokenCount = result.tokens.length;
  const charCount = text.length;
  const byteCount = useMemo(() => new TextEncoder().encode(text).length, [text]);
  const ratio = charCount > 0 ? (charCount / Math.max(tokenCount, 1)).toFixed(2) : '—';
  const contextPct = ((tokenCount / model.contextWindow) * 100).toFixed(2);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="model" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">
            Model
          </label>
          <select
            id="model"
            value={modelId}
            onChange={(e) => setModelId(e.target.value as TiktokenModel)}
            className="panel px-3 py-2 font-mono text-sm bg-[color:var(--color-paper-50)]"
          >
            {MODEL_OPTIONS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label} — {m.family}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={() => setText('')}
          className="ml-auto text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] hover:text-[color:var(--color-fg)]"
        >
          Clear
        </button>
      </div>

      <div>
        <label htmlFor="text" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">
          Text
        </label>
        <textarea
          id="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
          className="w-full h-48 panel p-3 font-mono text-sm leading-relaxed resize-y"
        />
      </div>

      <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
        <Stat label="Tokens" value={tokenCount.toLocaleString()} highlight />
        <Stat label="Chars" value={charCount.toLocaleString()} />
        <Stat label="Bytes" value={byteCount.toLocaleString()} />
        <Stat label="Chars / token" value={ratio} />
      </div>

      <div className="panel p-3 text-xs font-mono text-[color:var(--color-fg-muted)]">
        Context window for <span className="text-[color:var(--color-fg)]">{model.label}</span>: {model.contextWindow.toLocaleString()} tokens
        <span className="mx-2">·</span>
        This input fills <span className="text-[color:var(--color-fg)]">{contextPct}%</span> of it.
      </div>

      <div>
        <div className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] mb-1.5">
          Token visualisation
        </div>
        <div className="panel p-3 font-mono text-sm leading-relaxed flex flex-wrap gap-1 max-h-72 overflow-auto">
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
  );
}

function Stat({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="panel p-3">
      <div className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">{label}</div>
      <div
        className={
          'mt-1 font-mono ' +
          (highlight
            ? 'text-2xl text-[color:var(--color-ink-900)]'
            : 'text-lg text-[color:var(--color-fg)]')
        }
      >
        {value}
      </div>
    </div>
  );
}
