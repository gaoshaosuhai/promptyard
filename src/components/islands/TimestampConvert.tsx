import { useEffect, useMemo, useState } from 'react';

type Unit = 's' | 'ms';

export default function TimestampConvert() {
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000));
  const [input, setInput] = useState('');
  const [unit, setUnit] = useState<Unit>('s');

  useEffect(() => {
    const t = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 1000);
    return () => clearInterval(t);
  }, []);

  const result = useMemo(() => {
    const trimmed = input.trim();
    if (!trimmed) return null;
    // Heuristic: numeric → unix timestamp; otherwise try Date.parse
    const numeric = /^-?\d+(\.\d+)?$/.test(trimmed);
    let date: Date | null = null;
    if (numeric) {
      const n = Number(trimmed);
      const ms = unit === 's' ? n * 1000 : n;
      date = new Date(ms);
    } else {
      const t = Date.parse(trimmed);
      if (!Number.isNaN(t)) date = new Date(t);
    }
    if (!date || Number.isNaN(date.getTime())) return null;
    return {
      unixSec: Math.floor(date.getTime() / 1000),
      unixMs: date.getTime(),
      iso: date.toISOString(),
      utc: date.toUTCString(),
      local: date.toString(),
      relative: relative(date),
    };
  }, [input, unit]);

  return (
    <div className="space-y-4">
      <div className="panel p-3">
        <div className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">Now (unix seconds)</div>
        <div className="font-mono text-2xl text-[color:var(--color-ink-900)]">{now.toLocaleString()}</div>
        <div className="text-xs font-mono text-[color:var(--color-fg-dim)]">{new Date(now * 1000).toISOString()}</div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <div className="md:col-span-2">
          <label htmlFor="ts-in" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">
            Input — unix timestamp or ISO/RFC date string
          </label>
          <input
            id="ts-in"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g., 1778421673 or 2026-05-10T10:30:00Z"
            className="panel w-full px-3 py-2 font-mono text-sm bg-[color:var(--color-paper-50)]"
          />
        </div>
        <div>
          <label htmlFor="ts-unit" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">Unit (numeric input)</label>
          <select id="ts-unit" value={unit} onChange={(e) => setUnit(e.target.value as Unit)} className="panel w-full px-3 py-2 font-mono text-sm bg-[color:var(--color-paper-50)]">
            <option value="s">seconds</option>
            <option value="ms">milliseconds</option>
          </select>
        </div>
      </div>

      {result ? (
        <div className="grid gap-3 md:grid-cols-2">
          <Row label="Unix seconds" value={result.unixSec.toString()} />
          <Row label="Unix milliseconds" value={result.unixMs.toString()} />
          <Row label="ISO 8601 UTC" value={result.iso} />
          <Row label="RFC UTC" value={result.utc} />
          <Row label="Local" value={result.local} />
          <Row label="Relative" value={result.relative} />
        </div>
      ) : input.trim() ? (
        <div role="alert" className="panel p-3 border-[color:var(--color-signal-red-500)]">
          <p className="text-sm text-[color:var(--color-signal-red-600)] font-mono">Could not parse "{input}" as a unix timestamp or date string.</p>
        </div>
      ) : (
        <p className="text-xs font-mono text-[color:var(--color-fg-dim)]">Type a timestamp or date string above to convert.</p>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="panel p-3">
      <div className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] flex items-center justify-between">
        <span>{label}</span>
        <button type="button" onClick={() => navigator.clipboard.writeText(value)} className="text-[color:var(--color-accent-cyan-500)]">copy</button>
      </div>
      <div className="mt-1 font-mono text-sm text-[color:var(--color-ink-900)] break-all">{value}</div>
    </div>
  );
}

function relative(d: Date): string {
  const diffSec = Math.round((Date.now() - d.getTime()) / 1000);
  const ago = diffSec >= 0;
  const abs = Math.abs(diffSec);
  const units: [number, string][] = [
    [60, 'second'],
    [60, 'minute'],
    [24, 'hour'],
    [30, 'day'],
    [12, 'month'],
    [Number.POSITIVE_INFINITY, 'year'],
  ];
  let n = abs;
  let unit = units[0][1];
  for (let i = 0; i < units.length; i++) {
    if (n < units[i][0]) {
      unit = units[i][1];
      break;
    }
    n = Math.round(n / units[i][0]);
    unit = units[Math.min(i + 1, units.length - 1)][1];
  }
  return `${n} ${unit}${n === 1 ? '' : 's'} ${ago ? 'ago' : 'from now'}`;
}
