import { useMemo, useState } from 'react';

type Mode = 'pretty' | 'minify';

const SAMPLE = `{"name":"promptyard","tools":[{"slug":"base64","cat":"encoding"},{"slug":"token-counter","cat":"tokens"}],"version":1.0}`;

export default function JsonFormat() {
  const [raw, setRaw] = useState(SAMPLE);
  const [mode, setMode] = useState<Mode>('pretty');
  const [indent, setIndent] = useState(2);

  const result = useMemo<{ output: string; error: string; size: { in: number; out: number } }>(() => {
    if (!raw.trim()) return { output: '', error: '', size: { in: 0, out: 0 } };
    try {
      const parsed = JSON.parse(raw);
      const output = mode === 'pretty' ? JSON.stringify(parsed, null, indent) : JSON.stringify(parsed);
      return { output, error: '', size: { in: raw.length, out: output.length } };
    } catch (e) {
      return { output: '', error: (e as Error).message, size: { in: raw.length, out: 0 } };
    }
  }, [raw, mode, indent]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="inline-flex rounded-sm border border-[color:var(--color-border)] overflow-hidden text-sm font-mono">
          <button type="button" onClick={() => setMode('pretty')} className={'px-3 py-2 ' + (mode === 'pretty' ? 'bg-[color:var(--color-ink-700)] text-[color:var(--color-paper-50)]' : 'bg-[color:var(--color-paper-50)] text-[color:var(--color-fg-muted)]')}>Pretty</button>
          <button type="button" onClick={() => setMode('minify')} className={'px-3 py-2 ' + (mode === 'minify' ? 'bg-[color:var(--color-ink-700)] text-[color:var(--color-paper-50)]' : 'bg-[color:var(--color-paper-50)] text-[color:var(--color-fg-muted)]')}>Minify</button>
        </div>
        {mode === 'pretty' && (
          <div>
            <label htmlFor="jf-indent" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">Indent</label>
            <select id="jf-indent" value={indent} onChange={(e) => setIndent(Number(e.target.value))} className="panel px-2 py-1 font-mono text-sm bg-[color:var(--color-paper-50)]">
              <option value={2}>2 spaces</option>
              <option value={4}>4 spaces</option>
              <option value={1}>1 tab</option>
            </select>
          </div>
        )}
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div>
          <label htmlFor="jf-in" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">Input</label>
          <textarea id="jf-in" value={raw} onChange={(e) => setRaw(e.target.value)} spellCheck={false} className="w-full h-[28rem] panel p-3 font-mono text-xs leading-relaxed resize-y" />
          <div className="mt-1 text-xs font-mono text-[color:var(--color-fg-dim)]">{result.size.in.toLocaleString()} chars</div>
        </div>
        <div>
          <div className="flex items-baseline justify-between mb-1.5">
            <label className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">Output</label>
            {result.output && <button type="button" onClick={() => navigator.clipboard.writeText(result.output)} className="text-xs font-mono text-[color:var(--color-accent-cyan-500)]">Copy</button>}
          </div>
          <textarea value={result.output} readOnly className="w-full h-[28rem] panel p-3 font-mono text-xs leading-relaxed resize-y bg-[color:var(--color-bg-soft)]" />
          <div className="mt-1 text-xs font-mono text-[color:var(--color-fg-dim)]">
            {result.size.out.toLocaleString()} chars
            {result.size.in > 0 && result.size.out > 0 && (
              <span className="ml-2">({result.size.out > result.size.in ? '+' : ''}{(((result.size.out - result.size.in) / result.size.in) * 100).toFixed(1)}%)</span>
            )}
          </div>
        </div>
      </div>

      {result.error && (
        <div role="alert" className="panel p-3 border-[color:var(--color-signal-red-500)]">
          <p className="text-sm text-[color:var(--color-signal-red-600)] font-mono">{result.error}</p>
        </div>
      )}
    </div>
  );
}
