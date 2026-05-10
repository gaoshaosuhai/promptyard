import { useMemo, useState } from 'react';
import Papa from 'papaparse';

type Direction = 'json2csv' | 'csv2json';

const SAMPLES: Record<Direction, string> = {
  json2csv: `[
  { "slug": "base64", "category": "encoding", "tokens": 1 },
  { "slug": "token-counter", "category": "tokens", "tokens": 1 },
  { "slug": "json-format", "category": "json", "tokens": 1 }
]`,
  csv2json: `slug,category,tokens
base64,encoding,1
token-counter,tokens,1
json-format,json,1`,
};

export default function JsonCsv() {
  const [direction, setDirection] = useState<Direction>('json2csv');
  const [input, setInput] = useState(SAMPLES.json2csv);
  const [delimiter, setDelimiter] = useState(',');

  const result = useMemo<{ output: string; error: string; rows: number }>(() => {
    if (!input.trim()) return { output: '', error: '', rows: 0 };
    try {
      if (direction === 'json2csv') {
        const parsed = JSON.parse(input);
        if (!Array.isArray(parsed)) throw new Error('Top-level value must be an array of objects.');
        const csv = Papa.unparse(parsed, { delimiter });
        return { output: csv, error: '', rows: parsed.length };
      }
      const parsed = Papa.parse(input, { header: true, skipEmptyLines: true, delimiter });
      if (parsed.errors.length > 0) {
        return { output: '', error: parsed.errors.map((e) => e.message).join('; '), rows: 0 };
      }
      return { output: JSON.stringify(parsed.data, null, 2), error: '', rows: parsed.data.length };
    } catch (e) {
      return { output: '', error: (e as Error).message, rows: 0 };
    }
  }, [direction, input, delimiter]);

  const swap = () => {
    const newDir: Direction = direction === 'json2csv' ? 'csv2json' : 'json2csv';
    setDirection(newDir);
    setInput(result.output || SAMPLES[newDir]);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">{direction === 'json2csv' ? 'JSON' : 'CSV'}</span>
        <button type="button" onClick={swap} className="panel px-3 py-1 font-mono text-sm hover:border-[color:var(--color-accent-cyan-400)]">⇄</button>
        <span className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">{direction === 'json2csv' ? 'CSV' : 'JSON'}</span>
        <div className="ml-auto">
          <label htmlFor="jc-delim" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] mr-2">Delimiter</label>
          <select id="jc-delim" value={delimiter} onChange={(e) => setDelimiter(e.target.value)} className="panel px-2 py-1 font-mono text-sm bg-[color:var(--color-paper-50)]">
            <option value=",">,</option>
            <option value=";">;</option>
            <option value="\t">tab</option>
            <option value="|">|</option>
          </select>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div>
          <label className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">Input</label>
          <textarea value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} className="w-full h-[28rem] panel p-3 font-mono text-xs leading-relaxed resize-y" />
        </div>
        <div>
          <div className="flex items-baseline justify-between mb-1.5">
            <label className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">Output</label>
            {result.output && <button type="button" onClick={() => navigator.clipboard.writeText(result.output)} className="text-xs font-mono text-[color:var(--color-accent-cyan-500)]">Copy</button>}
          </div>
          <textarea value={result.output} readOnly className="w-full h-[28rem] panel p-3 font-mono text-xs leading-relaxed resize-y bg-[color:var(--color-bg-soft)]" />
          <div className="mt-1 text-xs font-mono text-[color:var(--color-fg-dim)]">{result.rows} row{result.rows === 1 ? '' : 's'}</div>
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
