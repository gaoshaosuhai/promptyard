import { useMemo, useState } from 'react';
import { encodingForModel, type TiktokenModel } from 'js-tiktoken';

interface CompareModel {
  id: string;
  label: string;
  family: string;
  encoding: string;          // tokenizer family for display
  tokenizerModel: TiktokenModel; // js-tiktoken model id (proxy for non-OpenAI)
  approximate: boolean;
}

const MODELS: CompareModel[] = [
  { id: 'gpt-4o', label: 'GPT-4o', family: 'OpenAI', encoding: 'o200k_base', tokenizerModel: 'gpt-4o', approximate: false },
  { id: 'gpt-4-turbo', label: 'GPT-4 Turbo', family: 'OpenAI', encoding: 'cl100k_base', tokenizerModel: 'gpt-4-turbo', approximate: false },
  { id: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo', family: 'OpenAI', encoding: 'cl100k_base', tokenizerModel: 'gpt-3.5-turbo', approximate: false },
  { id: 'claude-3-7-sonnet', label: 'Claude 3.7 Sonnet', family: 'Anthropic', encoding: 'Claude (approx via o200k)', tokenizerModel: 'gpt-4o', approximate: true },
  { id: 'gemini-2-0-pro', label: 'Gemini 2.0 Pro', family: 'Google', encoding: 'Gemini (approx via o200k)', tokenizerModel: 'gpt-4o', approximate: true },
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

  const max = Math.max(...counts.map((c) => c.tokens), 1);
  const charCount = text.length;
  const byteCount = useMemo(() => new TextEncoder().encode(text).length, [text]);

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="mc-text" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">
          Text
        </label>
        <textarea
          id="mc-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
          className="w-full h-[28rem] panel p-3 font-mono text-sm leading-relaxed resize-y"
        />
        <div className="mt-1 text-xs font-mono text-[color:var(--color-fg-dim)]">
          {charCount.toLocaleString()} chars · {byteCount.toLocaleString()} bytes
        </div>
      </div>

      <div className="space-y-2">
        {counts.map((c) => {
          const pct = (c.tokens / max) * 100;
          const ratio = charCount > 0 ? (charCount / Math.max(c.tokens, 1)).toFixed(2) : '—';
          return (
            <div key={c.id} className="panel p-3">
              <div className="flex items-baseline justify-between gap-3 flex-wrap">
                <div>
                  <span className="display text-base text-[color:var(--color-ink-900)]">{c.label}</span>
                  <span className="ml-2 text-xs font-mono text-[color:var(--color-fg-dim)]">{c.family} · {c.encoding}</span>
                  {c.approximate && (
                    <span className="ml-2 text-xs font-mono uppercase tracking-wide text-[color:var(--color-signal-red-500)]">approx</span>
                  )}
                </div>
                <div className="font-mono text-sm">
                  <span className="text-xl text-[color:var(--color-ink-900)]">{c.tokens.toLocaleString()}</span>
                  <span className="ml-2 text-[color:var(--color-fg-dim)]">{ratio} c/t</span>
                </div>
              </div>
              <div className="mt-2 h-1.5 w-full rounded-sm overflow-hidden bg-[color:var(--color-bg-soft)]">
                <div
                  className={c.approximate ? 'h-full bg-[color:var(--color-paper-300)]' : 'h-full bg-[color:var(--color-accent-cyan-400)]'}
                  style={{ width: pct + '%' }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div role="note" className="text-xs font-mono text-[color:var(--color-fg-muted)]">
        Bars normalised to the highest count. Anthropic and Google rows are approximate — use the provider's <code>count_tokens</code> API for billing-precise numbers.
      </div>
    </div>
  );
}
