import { useMemo, useState } from 'react';

interface ModelTier {
  id: string;
  label: string;
  // Public default tier limits (Tier 1 / standard) — verify with your account.
  rpm: number; // requests / min
  tpm: number; // tokens / min
  source: string;
}

const MODELS: ModelTier[] = [
  { id: 'gpt-4o', label: 'OpenAI GPT-4o (Tier 1)', rpm: 500, tpm: 30_000, source: 'platform.openai.com/account/limits' },
  { id: 'gpt-4o-tier4', label: 'OpenAI GPT-4o (Tier 4)', rpm: 10_000, tpm: 800_000, source: 'platform.openai.com/account/limits' },
  { id: 'gpt-4o-mini', label: 'OpenAI GPT-4o mini (Tier 1)', rpm: 500, tpm: 200_000, source: 'platform.openai.com/account/limits' },
  { id: 'claude-3-7-sonnet', label: 'Anthropic Claude 3.7 Sonnet (Tier 1)', rpm: 50, tpm: 40_000, source: 'docs.anthropic.com/en/api/rate-limits' },
  { id: 'claude-3-7-sonnet-t4', label: 'Anthropic Claude 3.7 Sonnet (Tier 4)', rpm: 4_000, tpm: 400_000, source: 'docs.anthropic.com/en/api/rate-limits' },
  { id: 'gemini-2-0-pro', label: 'Gemini 2.0 Pro (Free)', rpm: 60, tpm: 1_000_000, source: 'ai.google.dev/pricing' },
];

export default function RateLimitCalc() {
  const [modelId, setModelId] = useState('gpt-4o');
  const [requestsPerMin, setRequestsPerMin] = useState(60);
  const [avgInputTokens, setAvgInputTokens] = useState(2000);
  const [avgOutputTokens, setAvgOutputTokens] = useState(400);

  const model = MODELS.find((m) => m.id === modelId)!;

  const stats = useMemo(() => {
    const tokensPerMin = requestsPerMin * (avgInputTokens + avgOutputTokens);
    const rpmUsage = requestsPerMin / model.rpm;
    const tpmUsage = tokensPerMin / model.tpm;
    const headroom = Math.max(0, 1 - Math.max(rpmUsage, tpmUsage));
    const limit = rpmUsage > tpmUsage ? 'rpm' : 'tpm';
    return { tokensPerMin, rpmUsage, tpmUsage, headroom, limit };
  }, [model, requestsPerMin, avgInputTokens, avgOutputTokens]);

  const breachRpm = stats.rpmUsage >= 1;
  const breachTpm = stats.tpmUsage >= 1;
  const breach = breachRpm || breachTpm;

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="rl-model" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">
          Model + tier
        </label>
        <select
          id="rl-model"
          value={modelId}
          onChange={(e) => setModelId(e.target.value)}
          className="panel w-full px-3 py-2 font-mono text-sm bg-[color:var(--color-paper-50)]"
        >
          {MODELS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label} — {m.rpm.toLocaleString()} rpm · {m.tpm.toLocaleString()} tpm
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <NumField label="Requests / min" value={requestsPerMin} step={10} onChange={setRequestsPerMin} />
        <NumField label="Avg input tokens" value={avgInputTokens} step={100} onChange={setAvgInputTokens} />
        <NumField label="Avg output tokens" value={avgOutputTokens} step={50} onChange={setAvgOutputTokens} />
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <UsageBar
          label="Requests per minute"
          used={requestsPerMin}
          max={model.rpm}
          breach={breachRpm}
          subtext={`${requestsPerMin.toLocaleString()} / ${model.rpm.toLocaleString()} rpm`}
        />
        <UsageBar
          label="Tokens per minute"
          used={stats.tokensPerMin}
          max={model.tpm}
          breach={breachTpm}
          subtext={`${stats.tokensPerMin.toLocaleString()} / ${model.tpm.toLocaleString()} tpm`}
        />
      </div>

      <div className="panel p-4">
        <div className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">Verdict</div>
        {breach ? (
          <p className="mt-1 font-mono text-[color:var(--color-signal-red-600)]">
            Over the limit on {breachRpm && breachTpm ? 'RPM and TPM' : breachRpm ? 'RPM' : 'TPM'}. Reduce traffic, queue, or request a tier upgrade.
          </p>
        ) : (
          <p className="mt-1 font-mono text-[color:var(--color-fg)]">
            Within limits. Headroom: {Math.round(stats.headroom * 100)}%. Bottleneck on {stats.limit.toUpperCase()}.
          </p>
        )}
      </div>

      <p className="text-xs font-mono text-[color:var(--color-fg-dim)]">
        Source: {model.source}. Limits depend on your account tier and usage history. Verify in your provider dashboard.
      </p>
    </div>
  );
}

function NumField({ label, value, step = 1, onChange }: { label: string; value: number; step?: number; onChange: (n: number) => void }) {
  return (
    <div>
      <label className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">{label}</label>
      <input
        type="number"
        min={0}
        step={step}
        value={value}
        onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
        className="panel w-full px-3 py-2 font-mono text-sm bg-[color:var(--color-paper-50)]"
      />
    </div>
  );
}

function UsageBar({ label, used, max, breach, subtext }: { label: string; used: number; max: number; breach: boolean; subtext: string }) {
  const pct = Math.min(100, (used / max) * 100);
  return (
    <div className="panel p-3">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">{label}</span>
        <span className={'font-mono text-xs ' + (breach ? 'text-[color:var(--color-signal-red-500)]' : 'text-[color:var(--color-fg-muted)]')}>
          {pct.toFixed(0)}%
        </span>
      </div>
      <div className="mt-2 h-2 w-full rounded-sm overflow-hidden bg-[color:var(--color-bg-soft)]">
        <div
          className={breach ? 'h-full bg-[color:var(--color-signal-red-500)]' : 'h-full bg-[color:var(--color-accent-cyan-400)]'}
          style={{ width: pct + '%' }}
        />
      </div>
      <div className="mt-1 text-xs font-mono text-[color:var(--color-fg-dim)]">{subtext}</div>
    </div>
  );
}
