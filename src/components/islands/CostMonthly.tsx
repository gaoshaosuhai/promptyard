import { useMemo, useState } from 'react';

interface CostModel {
  id: string;
  label: string;
  provider: string;
  inputPrice: number;
  outputPrice: number;
}

const MODELS: CostModel[] = [
  { id: 'gpt-4o', label: 'GPT-4o', provider: 'OpenAI', inputPrice: 2.5, outputPrice: 10 },
  { id: 'gpt-4o-mini', label: 'GPT-4o mini', provider: 'OpenAI', inputPrice: 0.15, outputPrice: 0.6 },
  { id: 'gpt-4-turbo', label: 'GPT-4 Turbo', provider: 'OpenAI', inputPrice: 10, outputPrice: 30 },
  { id: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo', provider: 'OpenAI', inputPrice: 0.5, outputPrice: 1.5 },
  { id: 'claude-3-7-sonnet', label: 'Claude 3.7 Sonnet', provider: 'Anthropic', inputPrice: 3, outputPrice: 15 },
  { id: 'claude-3-7-opus', label: 'Claude 3.7 Opus', provider: 'Anthropic', inputPrice: 15, outputPrice: 75 },
  { id: 'claude-3-5-haiku', label: 'Claude 3.5 Haiku', provider: 'Anthropic', inputPrice: 0.8, outputPrice: 4 },
  { id: 'gemini-2-0-pro', label: 'Gemini 2.0 Pro', provider: 'Google', inputPrice: 1.25, outputPrice: 5 },
  { id: 'gemini-2-0-flash', label: 'Gemini 2.0 Flash', provider: 'Google', inputPrice: 0.1, outputPrice: 0.4 },
  { id: 'deepseek-v3', label: 'DeepSeek V3', provider: 'DeepSeek', inputPrice: 0.27, outputPrice: 1.1 },
];

export default function CostMonthly() {
  const [requestsPerDay, setRequestsPerDay] = useState(10000);
  const [avgInputTokens, setAvgInputTokens] = useState(2000);
  const [avgOutputTokens, setAvgOutputTokens] = useState(400);
  const [cacheHitRate, setCacheHitRate] = useState(0); // 0..100, applies discount to input
  const [cacheDiscount, setCacheDiscount] = useState(50); // % off input

  const monthlyRows = useMemo(() => {
    const callsPerMonth = requestsPerDay * 30;
    const inputTokensTotal = callsPerMonth * avgInputTokens;
    const outputTokensTotal = callsPerMonth * avgOutputTokens;
    const cachedInputTokens = inputTokensTotal * (cacheHitRate / 100);
    const uncachedInputTokens = inputTokensTotal - cachedInputTokens;
    const effectiveCacheDiscount = 1 - cacheDiscount / 100;

    return MODELS.map((m) => {
      const inputCost =
        (uncachedInputTokens / 1_000_000) * m.inputPrice +
        (cachedInputTokens / 1_000_000) * m.inputPrice * effectiveCacheDiscount;
      const outputCost = (outputTokensTotal / 1_000_000) * m.outputPrice;
      return {
        ...m,
        callsPerMonth,
        inputTokensTotal,
        outputTokensTotal,
        inputCost,
        outputCost,
        total: inputCost + outputCost,
      };
    }).sort((a, b) => a.total - b.total);
  }, [requestsPerDay, avgInputTokens, avgOutputTokens, cacheHitRate, cacheDiscount]);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-3">
        <NumField label="Requests per day" value={requestsPerDay} step={100} onChange={setRequestsPerDay} />
        <NumField label="Avg input tokens" value={avgInputTokens} step={100} onChange={setAvgInputTokens} />
        <NumField label="Avg output tokens" value={avgOutputTokens} step={50} onChange={setAvgOutputTokens} />
      </div>

      <div className="panel p-4 space-y-3">
        <div className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">Prompt caching (optional)</div>
        <div className="grid gap-3 md:grid-cols-2">
          <NumField label="Cache hit rate (%)" value={cacheHitRate} step={5} max={100} onChange={(v) => setCacheHitRate(Math.min(100, v))} />
          <NumField label="Cache discount (%)" value={cacheDiscount} step={5} max={100} onChange={(v) => setCacheDiscount(Math.min(100, v))} />
        </div>
        <p className="text-xs font-mono text-[color:var(--color-fg-dim)]">
          Default 50% matches OpenAI's prompt-caching discount. Anthropic up to 90% on cache reads. Discount applies to input cost only.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm font-mono border-separate" style={{ borderSpacing: 0 }}>
          <thead>
            <tr className="text-left text-[color:var(--color-fg-muted)]">
              <th className="px-3 py-2 border-b border-[color:var(--color-border)]">Model</th>
              <th className="px-3 py-2 border-b border-[color:var(--color-border)] text-right">Input cost</th>
              <th className="px-3 py-2 border-b border-[color:var(--color-border)] text-right">Output cost</th>
              <th className="px-3 py-2 border-b border-[color:var(--color-border)] text-right">Monthly total</th>
            </tr>
          </thead>
          <tbody>
            {monthlyRows.map((r, i) => (
              <tr key={r.id} className={i === 0 ? 'bg-[color:color-mix(in_oklab,var(--color-accent-cyan-400)_10%,transparent)]' : 'hover:bg-[color:var(--color-bg-soft)]'}>
                <td className="px-3 py-2 border-b border-[color:var(--color-border)] text-[color:var(--color-ink-900)]">{r.label} <span className="text-xs text-[color:var(--color-fg-dim)]">{r.provider}</span></td>
                <td className="px-3 py-2 border-b border-[color:var(--color-border)] text-right">{fmtUsd(r.inputCost)}</td>
                <td className="px-3 py-2 border-b border-[color:var(--color-border)] text-right">{fmtUsd(r.outputCost)}</td>
                <td className="px-3 py-2 border-b border-[color:var(--color-border)] text-right text-[color:var(--color-ink-900)]">{fmtUsd(r.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs font-mono text-[color:var(--color-fg-muted)]">
        Cheapest row highlighted. Total = (input × $/M) + (output × $/M). Ignores fixed costs (egress, dashboards, embeddings, vector DB).
      </p>
    </div>
  );
}

function NumField({ label, value, step = 1, max, onChange }: { label: string; value: number; step?: number; max?: number; onChange: (n: number) => void }) {
  return (
    <div>
      <label className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">{label}</label>
      <input
        type="number"
        min={0}
        step={step}
        max={max}
        value={value}
        onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
        className="panel w-full px-3 py-2 font-mono text-sm bg-[color:var(--color-paper-50)]"
      />
    </div>
  );
}

function fmtUsd(n: number): string {
  if (n === 0) return '$0';
  if (n < 1) return '$' + n.toFixed(2);
  if (n < 1000) return '$' + n.toFixed(2);
  if (n < 1_000_000) return '$' + (n / 1000).toFixed(1) + 'k';
  return '$' + (n / 1_000_000).toFixed(2) + 'M';
}
