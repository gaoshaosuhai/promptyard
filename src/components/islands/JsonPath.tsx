import { useMemo, useState } from 'react';
import { JSONPath } from 'jsonpath-plus';

const SAMPLE_DOC = `{
  "store": {
    "books": [
      { "title": "The Pragmatic Programmer", "price": 39.99, "tags": ["dev", "classic"] },
      { "title": "Designing Data-Intensive Applications", "price": 47.5, "tags": ["data", "systems"] },
      { "title": "Refactoring", "price": 35, "tags": ["dev", "patterns"] }
    ],
    "currency": "USD"
  }
}`;

const SAMPLE_QUERIES = [
  { label: 'All book titles', q: '$.store.books[*].title' },
  { label: 'Books cheaper than $40', q: '$.store.books[?(@.price < 40)]' },
  { label: 'First book', q: '$.store.books[0]' },
  { label: 'All tags (flat)', q: '$..tags[*]' },
];

export default function JsonPathTool() {
  const [doc, setDoc] = useState(SAMPLE_DOC);
  const [query, setQuery] = useState(SAMPLE_QUERIES[0].q);

  const result = useMemo<{ output: string; error: string; matches: number }>(() => {
    if (!doc.trim() || !query.trim()) return { output: '', error: '', matches: 0 };
    try {
      const parsed = JSON.parse(doc);
      const matches = JSONPath({ path: query, json: parsed });
      return { output: JSON.stringify(matches, null, 2), error: '', matches: Array.isArray(matches) ? matches.length : 0 };
    } catch (e) {
      return { output: '', error: (e as Error).message, matches: 0 };
    }
  }, [doc, query]);

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="jp-q" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">JSONPath query</label>
        <input id="jp-q" type="text" value={query} onChange={(e) => setQuery(e.target.value)} spellCheck={false} className="panel w-full px-3 py-2 font-mono text-sm bg-[color:var(--color-paper-50)]" />
        <div className="mt-2 flex flex-wrap gap-2">
          {SAMPLE_QUERIES.map((s) => (
            <button key={s.q} type="button" onClick={() => setQuery(s.q)} className="text-xs font-mono panel px-2 py-1 hover:border-[color:var(--color-accent-cyan-400)]">{s.label}</button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div>
          <label htmlFor="jp-doc" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">JSON document</label>
          <textarea id="jp-doc" value={doc} onChange={(e) => setDoc(e.target.value)} spellCheck={false} className="w-full h-80 panic panel p-3 font-mono text-xs leading-relaxed resize-y" />
        </div>
        <div>
          <div className="flex items-baseline justify-between mb-1.5">
            <label className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">Matches ({result.matches})</label>
            {result.output && <button type="button" onClick={() => navigator.clipboard.writeText(result.output)} className="text-xs font-mono text-[color:var(--color-accent-cyan-500)]">Copy</button>}
          </div>
          <textarea value={result.output} readOnly className="w-full h-80 panel p-3 font-mono text-xs leading-relaxed resize-y bg-[color:var(--color-bg-soft)]" />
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
