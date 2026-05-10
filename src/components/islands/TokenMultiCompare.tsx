import { useMemo, useState } from 'react';
import { encodingForModel, type TiktokenModel } from 'js-tiktoken';

interface CompareModel {
  id: string;
  label: string;
  family: string;
  encoding: string;
  tokenizerModel: TiktokenModel;
  approximate: boolean;
}

const MODELS: CompareModel[] = [
  { id: 'gpt-4o', label: 'GPT-4o', family: 'OpenAI', encoding: 'o200k_base', tokenizerModel: 'gpt-4o', approximate: false },
  { id: 'gpt-4-turbo', label: 'GPT-4 Turbo', family: 'OpenAI', encoding: 'cl100k_base', tokenizerModel: 'gpt-4-turbo', approximate: false },
  { id: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo', family: 'OpenAI', encoding: 'cl100k_base', tokenizerModel: 'gpt-3.5-turbo', approximate: false },
  { id: 'claude-3-7-sonnet', label: 'Claude 3.7 Sonnet', family: 'Anthropic', encoding: 'approx via o200k', tokenizerModel: 'gpt-4o', approximate: true },
  { id: 'gemini-2-0-pro', label: 'Gemini 2.0 Pro', family: 'Google', encoding: 'approx via o200k', tokenizerModel: 'gpt-4o', approximate: true },
];

const SAMPLE = `The quick brown fox jumps over the lazy dog. 🦊
你好，世界——这是一段中文测试。
const greeting = (name: string) => \`Hi, \${name}!\`;`;

export default function TokenMultiCompare() {
  const [text, setText] = useState(SAMPLE);

  const counts = useMemo(() => {
    if (!text) return MODELS.map((m) => ({ ...m, tokens: 0 }));
    return MODELS.map((m) => {
      try {
        return { ...m, tokens: encodingForModel(m.tokenizerModel).encode(text).length };
      } catch {
        return { ...m, tokens: 0 };
      }
    });
  }, [text]);

  const exactCounts = counts.filter((c) => !c.approximate && c.tokens > 0);
  const minTokens = exactCounts.length > 0 ? Math.min(...exactCounts.map((c) => c.tokens)) : 0;
  const max = Math.max(...counts.map((c) => c.tokens), 1);
  const charCount = text.length;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="space-y-2">
        <div className="flex items-baseline justify-between">
          <label htmlFor="mc-text" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">
            Type or paste text
          </label>
          <span className="text-xs font-mono text-[color:var(--color-fg-dim)]">
            {charCount.toLocaleString()} chars
          </span>
        </div>
        <textarea
          id="mc-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
          className="w-full h-72 panel p-3 font-mono text-sm leading-relaxed resize-y"
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-baseline justify-between">
          <span className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">
            Token count per model
          </span>
          {minTokens > 0 && (
            <span className="text-xs font-mono text-[color:var(--color-fg-dim)]">
              Lowest: <span className="text-[color:var(--color-accent-cyan-500)]">{minTokens.toLocaleString()}</span>
            </span>
          )}
        </div>
        <div className="space-y-1.5">
          {counts.map((c) => {
            const pct = (c.tokens / max) * 100;
            const isMin = !c.approximate && c.tokens === minTokens && minTokens > 0;
            const ratio = charCount > 0 && c.tokens > 0 ? (charCount / c.tokens).toFixed(2) : '—';
            return (
              <div key={c.id} className="panel p-3">
                <div className="flex items-baseline justify-between gap-3 flex-wrap">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="display text-base text-[color:var(--color-ink-900)]">{c.label}</span>
                    <span className="text-[0.65rem] uppercase tracking-[0.1em] font-mono text-[color:var(--color-fg-dim)]">{c.family}</span>
                    {c.approximate && (
                      <span className="text-[0.65rem] uppercase tracking-[0.1em] font-mono text-[color:var(--color-signal-red-500)]">approx</span>
                    )}
                    {isMin && (
                      <span className="text-[0.65rem] uppercase tracking-[0.1em] font-mono text-[color:var(--color-paper-50)] bg-[color:var(--color-accent-cyan-500)] px-1.5 py-0.5 rounded-sm">
                        cheapest
                      </span>
                    )}
                  </div>
                  <div className="font-mono">
                    <span className="text-xl text-[color:var(--color-ink-900)]">{c.tokens.toLocaleString()}</span>
                    <span className="ml-1 text-xs text-[color:var(--color-fg-muted)]">tokens</span>
                  </div>
                </div>
                <div className="mt-2 h-1.5 w-full rounded-sm overflow-hidden bg-[color:var(--color-bg-soft)]">
                  <div
                    className={c.approximate ? 'h-full bg-[color:var(--color-paper-300)]' : 'h-full bg-[color:var(--color-accent-cyan-400)]'}
                    style={{ width: pct + '%' }}
                  />
                </div>
                <div className="mt-1 text-[0.7rem] font-mono text-[color:var(--color-fg-dim)]">
                  {ratio} chars/token · tokenizer {c.encoding}
                </div>
              </div>
            );
          })}
        </div>
        <p className="text-xs font-mono text-[color:var(--color-fg-muted)]">
          Lower count = denser tokenization = cheaper per call. Anthropic + Google rows are approximate (~10% off).
        </p>
      </div>
    </div>
  );
}
