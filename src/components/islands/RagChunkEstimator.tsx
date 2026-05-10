import { useMemo, useState } from 'react';
import { encodingForModel, type TiktokenModel } from 'js-tiktoken';

interface SizeMode {
  label: string;
  helper: string;
  computeTokens: (input: string, model: TiktokenModel) => number;
}

const MODES: Record<'paste' | 'manual', SizeMode> = {
  paste: {
    label: 'Paste sample text',
    helper: 'Tokenizer counts your sample.',
    computeTokens: (input, model) => {
      try {
        return encodingForModel(model).encode(input).length;
      } catch {
        return 0;
      }
    },
  },
  manual: {
    label: 'Enter total tokens',
    helper: 'Use this if you already know your corpus size.',
    computeTokens: (input) => Math.max(0, Math.floor(Number(input) || 0)),
  },
};

export default function RagChunkEstimator() {
  const [mode, setMode] = useState<'paste' | 'manual'>('paste');
  const [input, setInput] = useState('');
  const [chunkSize, setChunkSize] = useState(500);
  const [overlap, setOverlap] = useState(50);
  const [embeddingModel] = useState<TiktokenModel>('gpt-4o'); // cl100k vs o200k diff is small for chunk math

  const totalTokens = MODES[mode].computeTokens(input, embeddingModel);

  const stats = useMemo(() => {
    if (totalTokens <= 0 || chunkSize <= 0) {
      return { chunks: 0, embedTokensTotal: 0, lastChunkSize: 0 };
    }
    const stride = Math.max(1, chunkSize - overlap);
    const chunks = Math.max(1, Math.ceil((totalTokens - overlap) / stride));
    const embedTokensTotal = chunks * chunkSize;
    const lastChunkSize = Math.max(0, totalTokens - (chunks - 1) * stride);
    return { chunks, embedTokensTotal, lastChunkSize };
  }, [totalTokens, chunkSize, overlap]);

  const overlapWarn = overlap >= chunkSize;
  const chunkSizeWarn = chunkSize > 8191; // OpenAI embedding max input
  const overlapPct = chunkSize > 0 ? ((overlap / chunkSize) * 100).toFixed(0) : '0';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => { setMode('paste'); setInput(''); }}
          className={
            'px-3 py-1.5 rounded-sm text-sm font-mono transition-colors ' +
            (mode === 'paste'
              ? 'bg-[color:var(--color-ink-700)] text-[color:var(--color-paper-50)]'
              : 'panel hover:border-[color:var(--color-accent-cyan-400)]')
          }
        >
          Paste sample
        </button>
        <button
          type="button"
          onClick={() => { setMode('manual'); setInput(''); }}
          className={
            'px-3 py-1.5 rounded-sm text-sm font-mono transition-colors ' +
            (mode === 'manual'
              ? 'bg-[color:var(--color-ink-700)] text-[color:var(--color-paper-50)]'
              : 'panel hover:border-[color:var(--color-accent-cyan-400)]')
          }
        >
          Enter total tokens
        </button>
        <span className="ml-2 self-center text-xs font-mono text-[color:var(--color-fg-dim)]">
          {MODES[mode].helper}
        </span>
      </div>

      {mode === 'paste' ? (
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste a representative sample of your corpus (one document is fine)…"
          spellCheck={false}
          className="w-full h-[28rem] panel p-3 font-mono text-sm leading-relaxed resize-y"
        />
      ) : (
        <input
          type="number"
          min={0}
          step={1000}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g., 500000"
          className="panel w-full px-3 py-2 font-mono text-sm bg-[color:var(--color-paper-50)]"
        />
      )}

      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <label htmlFor="rce-chunk" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">
            Chunk size (tokens)
          </label>
          <input
            id="rce-chunk"
            type="number"
            min={1}
            step={50}
            value={chunkSize}
            onChange={(e) => setChunkSize(Math.max(1, Number(e.target.value) || 0))}
            className="panel w-full px-3 py-2 font-mono text-sm bg-[color:var(--color-paper-50)]"
          />
        </div>
        <div>
          <label htmlFor="rce-overlap" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">
            Overlap (tokens) — {overlapPct}% of chunk
          </label>
          <input
            id="rce-overlap"
            type="number"
            min={0}
            step={10}
            value={overlap}
            onChange={(e) => setOverlap(Math.max(0, Number(e.target.value) || 0))}
            className="panel w-full px-3 py-2 font-mono text-sm bg-[color:var(--color-paper-50)]"
          />
        </div>
      </div>

      <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
        <Stat label="Total tokens" value={totalTokens.toLocaleString()} />
        <Stat label="Chunks" value={stats.chunks.toLocaleString()} highlight />
        <Stat label="Embed tokens (with overlap)" value={stats.embedTokensTotal.toLocaleString()} />
        <Stat label="Last chunk size" value={stats.lastChunkSize.toLocaleString()} />
      </div>

      {(overlapWarn || chunkSizeWarn) && (
        <div role="alert" className="panel p-3 border-[color:var(--color-signal-red-500)] space-y-1 text-sm text-[color:var(--color-signal-red-600)]">
          {overlapWarn && <p>Overlap ≥ chunk size means infinite chunks — set overlap below chunk size.</p>}
          {chunkSizeWarn && <p>Chunk size {chunkSize.toLocaleString()} exceeds OpenAI embedding max input (8191). Reduce chunk size or split before embedding.</p>}
        </div>
      )}

      <p className="text-xs font-mono text-[color:var(--color-fg-muted)]">
        With overlap, you re-embed the overlap region in each adjacent chunk — that's why "Embed tokens" exceeds total tokens. Cost scales with the embed-tokens column.
      </p>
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
