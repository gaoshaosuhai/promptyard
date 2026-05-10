import { useEffect, useState } from 'react';

type Version = 'v4' | 'v7';

function uuidV4(): string {
  if (typeof crypto !== 'undefined' && (crypto as any).randomUUID) return (crypto as any).randomUUID();
  // Fallback (less common — modern browsers all have crypto.randomUUID)
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  return formatUuid(bytes);
}

function uuidV7(): string {
  // Draft RFC 9562 UUIDv7: 48-bit ms timestamp + 4-bit version + 12-bit rand_a + 2-bit variant + 62-bit rand_b
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  const ts = BigInt(Date.now());
  bytes[0] = Number((ts >> 40n) & 0xffn);
  bytes[1] = Number((ts >> 32n) & 0xffn);
  bytes[2] = Number((ts >> 24n) & 0xffn);
  bytes[3] = Number((ts >> 16n) & 0xffn);
  bytes[4] = Number((ts >> 8n) & 0xffn);
  bytes[5] = Number(ts & 0xffn);
  // version 7
  bytes[6] = (bytes[6] & 0x0f) | 0x70;
  // variant 10
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  return formatUuid(bytes);
}

function formatUuid(b: Uint8Array): string {
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export default function UuidGen() {
  const [version, setVersion] = useState<Version>('v4');
  const [count, setCount] = useState(5);
  const [items, setItems] = useState<string[]>([]);

  const regenerate = () => {
    const next: string[] = [];
    for (let i = 0; i < count; i++) next.push(version === 'v4' ? uuidV4() : uuidV7());
    setItems(next);
  };

  useEffect(() => {
    regenerate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, count]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="inline-flex rounded-sm border border-[color:var(--color-border)] overflow-hidden text-sm font-mono">
          <button type="button" onClick={() => setVersion('v4')} className={'px-4 py-2 ' + (version === 'v4' ? 'bg-[color:var(--color-ink-700)] text-[color:var(--color-paper-50)]' : 'bg-[color:var(--color-paper-50)] text-[color:var(--color-fg-muted)]')}>v4 (random)</button>
          <button type="button" onClick={() => setVersion('v7')} className={'px-4 py-2 ' + (version === 'v7' ? 'bg-[color:var(--color-ink-700)] text-[color:var(--color-paper-50)]' : 'bg-[color:var(--color-paper-50)] text-[color:var(--color-fg-muted)]')}>v7 (time-ordered)</button>
        </div>
        <div>
          <label htmlFor="uu-count" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">Count</label>
          <input id="uu-count" type="number" min={1} max={100} value={count} onChange={(e) => setCount(Math.max(1, Math.min(100, Number(e.target.value) || 1)))} className="panel px-3 py-2 font-mono text-sm bg-[color:var(--color-paper-50)] w-24" />
        </div>
        <button type="button" onClick={regenerate} className="panel px-4 py-2 text-sm font-mono hover:border-[color:var(--color-accent-cyan-400)]">Regenerate</button>
        <button type="button" onClick={() => navigator.clipboard.writeText(items.join('\n'))} disabled={items.length === 0} className="ml-auto text-xs font-mono text-[color:var(--color-accent-cyan-500)] disabled:opacity-50">Copy all</button>
      </div>

      <ul className="panel p-3 space-y-1 font-mono text-sm">
        {items.map((u, i) => (
          <li key={i} className="flex items-center gap-2">
            <span className="text-[color:var(--color-fg-dim)] text-xs w-6 text-right">{i + 1}</span>
            <span className="text-[color:var(--color-ink-900)] grow break-all">{u}</span>
            <button type="button" onClick={() => navigator.clipboard.writeText(u)} className="text-xs text-[color:var(--color-accent-cyan-500)]">copy</button>
          </li>
        ))}
      </ul>

      <p className="text-xs font-mono text-[color:var(--color-fg-muted)]">
        v7 IDs are time-ordered — sortable by creation time. Use them as primary keys instead of v4 to avoid index fragmentation in databases. v4 is purely random.
      </p>
    </div>
  );
}
