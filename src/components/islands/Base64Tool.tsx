import { useMemo, useState } from 'react';

type Mode = 'encode' | 'decode';

function utf8ToBase64(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

function base64ToUtf8(input: string): string {
  // strip whitespace; tolerate URL-safe base64 by remapping chars and re-padding
  const normalized = input.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

export default function Base64Tool() {
  const [mode, setMode] = useState<Mode>('encode');
  const [input, setInput] = useState('');

  const result = useMemo<{ output: string; error: string }>(() => {
    if (input === '') return { output: '', error: '' };
    try {
      const output = mode === 'encode' ? utf8ToBase64(input) : base64ToUtf8(input);
      return { output, error: '' };
    } catch (err) {
      return {
        output: '',
        error: mode === 'decode' ? 'Input is not valid base64 (or not valid UTF-8 once decoded).' : (err as Error).message,
      };
    }
  }, [mode, input]);

  const charCount = input.length;
  const byteCount = useMemo(() => new TextEncoder().encode(input).length, [input]);
  const outBytes = useMemo(() => new TextEncoder().encode(result.output).length, [result.output]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-sm border border-[color:var(--color-border)] overflow-hidden text-sm font-mono">
          <button
            type="button"
            onClick={() => setMode('encode')}
            className={
              'px-4 py-2 transition-colors ' +
              (mode === 'encode'
                ? 'bg-[color:var(--color-ink-700)] text-[color:var(--color-paper-50)]'
                : 'bg-[color:var(--color-paper-50)] text-[color:var(--color-fg-muted)] hover:text-[color:var(--color-fg)]')
            }
          >
            Encode
          </button>
          <button
            type="button"
            onClick={() => setMode('decode')}
            className={
              'px-4 py-2 transition-colors ' +
              (mode === 'decode'
                ? 'bg-[color:var(--color-ink-700)] text-[color:var(--color-paper-50)]'
                : 'bg-[color:var(--color-paper-50)] text-[color:var(--color-fg-muted)] hover:text-[color:var(--color-fg)]')
            }
          >
            Decode
          </button>
        </div>
        <button
          type="button"
          onClick={() => setInput('')}
          className="ml-auto text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] hover:text-[color:var(--color-fg)]"
        >
          Clear
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <label className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">
            {mode === 'encode' ? 'Plain text' : 'Base64 input'}
          </label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={mode === 'encode' ? 'Paste text to encode…' : 'Paste base64 to decode…'}
            spellCheck={false}
            className="w-full h-56 panel p-3 font-mono text-sm leading-relaxed resize-y"
          />
          <div className="mt-1 text-xs font-mono text-[color:var(--color-fg-dim)]">
            {charCount} chars · {byteCount} bytes
          </div>
        </div>

        <div>
          <label className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">
            {mode === 'encode' ? 'Base64 output' : 'Decoded text'}
          </label>
          <textarea
            value={result.output}
            readOnly
            placeholder="Output appears here."
            className="w-full h-56 panel p-3 font-mono text-sm leading-relaxed resize-y bg-[color:var(--color-bg-soft)]"
          />
          <div className="mt-1 flex items-center gap-3 text-xs font-mono">
            <span className="text-[color:var(--color-fg-dim)]">{result.output.length} chars · {outBytes} bytes</span>
            {result.output && (
              <button
                type="button"
                onClick={() => navigator.clipboard.writeText(result.output)}
                className="ml-auto text-[color:var(--color-accent-cyan-500)] hover:text-[color:var(--color-accent-cyan-600)]"
              >
                Copy
              </button>
            )}
          </div>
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
