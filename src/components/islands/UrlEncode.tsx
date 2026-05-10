import { useMemo, useState } from 'react';

type Mode = 'encode' | 'decode';
type Variant = 'component' | 'uri' | 'plus';

const SAMPLE = 'https://example.com/search?q=hello world&lang=en+us';

function encode(input: string, variant: Variant): string {
  if (variant === 'component') return encodeURIComponent(input);
  if (variant === 'uri') return encodeURI(input);
  // form-urlencoded — replace space with +
  return encodeURIComponent(input).replace(/%20/g, '+');
}

function decode(input: string, variant: Variant): string {
  if (variant === 'plus') return decodeURIComponent(input.replace(/\+/g, ' '));
  if (variant === 'uri') return decodeURI(input);
  return decodeURIComponent(input);
}

export default function UrlEncode() {
  const [mode, setMode] = useState<Mode>('encode');
  const [variant, setVariant] = useState<Variant>('component');
  const [input, setInput] = useState(SAMPLE);

  const result = useMemo(() => {
    if (!input) return { output: '', error: '' };
    try {
      return { output: mode === 'encode' ? encode(input, variant) : decode(input, variant), error: '' };
    } catch (e) {
      return { output: '', error: (e as Error).message };
    }
  }, [mode, variant, input]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="inline-flex rounded-sm border border-[color:var(--color-border)] overflow-hidden text-sm font-mono">
          <button type="button" onClick={() => setMode('encode')} className={'px-4 py-2 ' + (mode === 'encode' ? 'bg-[color:var(--color-ink-700)] text-[color:var(--color-paper-50)]' : 'bg-[color:var(--color-paper-50)] text-[color:var(--color-fg-muted)]')}>Encode</button>
          <button type="button" onClick={() => setMode('decode')} className={'px-4 py-2 ' + (mode === 'decode' ? 'bg-[color:var(--color-ink-700)] text-[color:var(--color-paper-50)]' : 'bg-[color:var(--color-paper-50)] text-[color:var(--color-fg-muted)]')}>Decode</button>
        </div>
        <div>
          <label htmlFor="ue-variant" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">Variant</label>
          <select id="ue-variant" value={variant} onChange={(e) => setVariant(e.target.value as Variant)} className="panel px-3 py-2 font-mono text-sm bg-[color:var(--color-paper-50)]">
            <option value="component">encodeURIComponent (path/query value)</option>
            <option value="uri">encodeURI (full URI)</option>
            <option value="plus">form-urlencoded (space → +)</option>
          </select>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <label className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">Input</label>
          <textarea value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} className="w-full h-[28rem] panel p-3 font-mono text-sm leading-relaxed resize-y" />
        </div>
        <div>
          <div className="flex items-baseline justify-between mb-1.5">
            <label className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">Output</label>
            {result.output && <button type="button" onClick={() => navigator.clipboard.writeText(result.output)} className="text-xs font-mono text-[color:var(--color-accent-cyan-500)]">Copy</button>}
          </div>
          <textarea value={result.output} readOnly className="w-full h-[28rem] panel p-3 font-mono text-sm leading-relaxed resize-y bg-[color:var(--color-bg-soft)]" />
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
