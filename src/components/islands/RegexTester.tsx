import { useMemo, useState } from 'react';

const SAMPLE_PATTERN = `\\b([A-Z][a-z]+)\\s+([A-Z][a-z]+)\\b`;
const SAMPLE_TEXT = `Names spotted: Alice Smith, Bob Jones, and Carol Davis.
Not a name: hello world, json text.
Edge: É Hugo, McDowell.`;

export default function RegexTester() {
  const [pattern, setPattern] = useState(SAMPLE_PATTERN);
  const [text, setText] = useState(SAMPLE_TEXT);
  const [flagG, setFlagG] = useState(true);
  const [flagI, setFlagI] = useState(false);
  const [flagM, setFlagM] = useState(false);
  const [flagS, setFlagS] = useState(false);
  const [flagU, setFlagU] = useState(false);

  const flags = (flagG ? 'g' : '') + (flagI ? 'i' : '') + (flagM ? 'm' : '') + (flagS ? 's' : '') + (flagU ? 'u' : '');

  const result = useMemo(() => {
    if (!pattern) return { matches: [] as RegExpMatchArray[], error: '', highlighted: text };
    try {
      const re = new RegExp(pattern, flags);
      const matches: RegExpMatchArray[] = [];
      let m: RegExpExecArray | null;
      const safetyCap = 5000;
      let i = 0;
      if (flagG) {
        while ((m = re.exec(text)) !== null) {
          matches.push(m);
          i++;
          if (i >= safetyCap) break;
          if (m.index === re.lastIndex) re.lastIndex++; // zero-width matches
        }
      } else {
        const single = text.match(re);
        if (single) matches.push(single);
      }

      // Build highlighted string. Use placeholders to escape < > then mark matches.
      let html = '';
      let pos = 0;
      const sorted = [...matches].sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
      for (const mm of sorted) {
        const start = mm.index ?? 0;
        const end = start + mm[0].length;
        html += escapeHtml(text.slice(pos, start));
        html += `<mark>${escapeHtml(mm[0])}</mark>`;
        pos = end;
      }
      html += escapeHtml(text.slice(pos));

      return { matches, error: '', highlighted: html };
    } catch (e) {
      return { matches: [], error: (e as Error).message, highlighted: escapeHtml(text) };
    }
  }, [pattern, flags, text, flagG]);

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="rg-pat" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">Pattern</label>
        <div className="flex items-stretch gap-1 font-mono text-sm">
          <span className="panel px-2 flex items-center text-[color:var(--color-fg-dim)]">/</span>
          <input id="rg-pat" type="text" value={pattern} onChange={(e) => setPattern(e.target.value)} spellCheck={false} className="panel flex-grow px-3 py-2 bg-[color:var(--color-paper-50)]" />
          <span className="panel px-2 flex items-center text-[color:var(--color-fg-dim)]">/{flags}</span>
        </div>
        <div className="mt-2 flex flex-wrap gap-3 text-xs font-mono">
          <FlagBox label="g (global)" on={flagG} onChange={setFlagG} />
          <FlagBox label="i (case-insensitive)" on={flagI} onChange={setFlagI} />
          <FlagBox label="m (multiline)" on={flagM} onChange={setFlagM} />
          <FlagBox label="s (dotall)" on={flagS} onChange={setFlagS} />
          <FlagBox label="u (unicode)" on={flagU} onChange={setFlagU} />
        </div>
      </div>

      <div>
        <label htmlFor="rg-text" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">Test text</label>
        <textarea id="rg-text" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} className="w-full h-[28rem] panel p-3 font-mono text-sm leading-relaxed resize-y" />
      </div>

      <div>
        <div className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] mb-1.5">Highlighted ({result.matches.length} match{result.matches.length === 1 ? '' : 'es'})</div>
        <div
          className="panel p-3 font-mono text-sm leading-relaxed whitespace-pre-wrap [&_mark]:bg-[color:color-mix(in_oklab,var(--color-accent-cyan-400)_30%,transparent)] [&_mark]:text-[color:var(--color-ink-900)] [&_mark]:px-0.5 [&_mark]:rounded-[2px]"
          dangerouslySetInnerHTML={{ __html: result.highlighted }}
        />
      </div>

      {result.matches.length > 0 && (
        <div>
          <div className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] mb-1.5">Match details</div>
          <ol className="space-y-1.5 font-mono text-xs">
            {result.matches.slice(0, 50).map((m, i) => (
              <li key={i} className="panel p-2">
                <span className="text-[color:var(--color-fg-dim)]">#{i + 1} @{m.index ?? '?'} </span>
                <span className="text-[color:var(--color-ink-900)]">{m[0]}</span>
                {m.length > 1 && (
                  <span className="ml-2 text-[color:var(--color-accent-cyan-500)]">groups: [{m.slice(1).map((g) => JSON.stringify(g)).join(', ')}]</span>
                )}
              </li>
            ))}
            {result.matches.length > 50 && (
              <li className="text-[color:var(--color-fg-dim)]">…and {result.matches.length - 50} more.</li>
            )}
          </ol>
        </div>
      )}

      {result.error && (
        <div role="alert" className="panel p-3 border-[color:var(--color-signal-red-500)]">
          <p className="text-sm text-[color:var(--color-signal-red-600)] font-mono">{result.error}</p>
        </div>
      )}
    </div>
  );
}

function FlagBox({ label, on, onChange }: { label: string; on: boolean; onChange: (b: boolean) => void }) {
  return (
    <label className="flex items-center gap-1.5 text-[color:var(--color-fg-muted)] select-none cursor-pointer">
      <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
