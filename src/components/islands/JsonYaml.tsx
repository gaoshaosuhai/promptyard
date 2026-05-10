import { useMemo, useState } from 'react';
import yaml from 'yaml';

type Direction = 'json2yaml' | 'yaml2json';

const SAMPLES: Record<Direction, string> = {
  json2yaml: `{
  "name": "promptyard",
  "version": "0.0.1",
  "tools": [
    { "slug": "base64", "category": "encoding" },
    { "slug": "token-counter", "category": "tokens" }
  ],
  "build": { "outDir": "dist", "compress": true }
}`,
  yaml2json: `name: promptyard
version: 0.0.1
tools:
  - slug: base64
    category: encoding
  - slug: token-counter
    category: tokens
build:
  outDir: dist
  compress: true`,
};

export default function JsonYaml() {
  const [direction, setDirection] = useState<Direction>('json2yaml');
  const [input, setInput] = useState(SAMPLES.json2yaml);

  const result = useMemo<{ output: string; error: string }>(() => {
    if (!input.trim()) return { output: '', error: '' };
    try {
      if (direction === 'json2yaml') {
        const parsed = JSON.parse(input);
        return { output: yaml.stringify(parsed, { indent: 2, lineWidth: 0 }), error: '' };
      }
      const parsed = yaml.parse(input);
      return { output: JSON.stringify(parsed, null, 2), error: '' };
    } catch (e) {
      return { output: '', error: (e as Error).message };
    }
  }, [direction, input]);

  const swap = () => {
    const newDir: Direction = direction === 'json2yaml' ? 'yaml2json' : 'json2yaml';
    setDirection(newDir);
    setInput(result.output || SAMPLES[newDir]);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">{direction === 'json2yaml' ? 'JSON' : 'YAML'}</span>
        <button type="button" onClick={swap} className="panel px-3 py-1 font-mono text-sm hover:border-[color:var(--color-accent-cyan-400)]">⇄</button>
        <span className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">{direction === 'json2yaml' ? 'YAML' : 'JSON'}</span>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div>
          <label className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">Input ({direction === 'json2yaml' ? 'JSON' : 'YAML'})</label>
          <textarea value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} className="w-full h-[28rem] panel p-3 font-mono text-xs leading-relaxed resize-y" />
        </div>
        <div>
          <div className="flex items-baseline justify-between mb-1.5">
            <label className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">Output ({direction === 'json2yaml' ? 'YAML' : 'JSON'})</label>
            {result.output && <button type="button" onClick={() => navigator.clipboard.writeText(result.output)} className="text-xs font-mono text-[color:var(--color-accent-cyan-500)]">Copy</button>}
          </div>
          <textarea value={result.output} readOnly className="w-full h-[28rem] panel p-3 font-mono text-xs leading-relaxed resize-y bg-[color:var(--color-bg-soft)]" />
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
