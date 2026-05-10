import { useMemo, useState } from 'react';

interface DiffLine {
  type: 'eq' | 'add' | 'del';
  left?: string;
  right?: string;
}

// Simple line-level diff using LCS. For prompt diffing this is enough; we
// don't need word-level or syntax-aware diff.
function lineDiff(a: string, b: string): DiffLine[] {
  const al = a.split('\n');
  const bl = b.split('\n');
  const m = al.length;
  const n = bl.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (al[i] === bl[j]) dp[i][j] = dp[i + 1][j + 1] + 1;
      else dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const lines: DiffLine[] = [];
  let i = 0, j = 0;
  while (i < m && j < n) {
    if (al[i] === bl[j]) { lines.push({ type: 'eq', left: al[i], right: bl[j] }); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) { lines.push({ type: 'del', left: al[i] }); i++; }
    else { lines.push({ type: 'add', right: bl[j] }); j++; }
  }
  while (i < m) { lines.push({ type: 'del', left: al[i++] }); }
  while (j < n) { lines.push({ type: 'add', right: bl[j++] }); }
  return lines;
}

export default function PromptDiff() {
  const [left, setLeft] = useState(
    `You are a senior engineer.\nReview this code for bugs.\nRespond concisely.`,
  );
  const [right, setRight] = useState(
    `You are a senior backend engineer.\nReview this code for bugs and unclear naming.\nRespond concisely with line refs.`,
  );

  const diff = useMemo(() => lineDiff(left, right), [left, right]);

  const adds = diff.filter((d) => d.type === 'add').length;
  const dels = diff.filter((d) => d.type === 'del').length;
  const eqs = diff.filter((d) => d.type === 'eq').length;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 lg:grid-cols-2">
        <div>
          <label htmlFor="pd-left" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">
            Prompt A (current)
          </label>
          <textarea
            id="pd-left"
            value={left}
            onChange={(e) => setLeft(e.target.value)}
            spellCheck={false}
            className="w-full h-80 panel p-3 font-mono text-xs leading-relaxed resize-y"
          />
        </div>
        <div>
          <label htmlFor="pd-right" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">
            Prompt B (proposed)
          </label>
          <textarea
            id="pd-right"
            value={right}
            onChange={(e) => setRight(e.target.value)}
            spellCheck={false}
            className="w-full h-80 panel p-3 font-mono text-xs leading-relaxed resize-y"
          />
        </div>
      </div>

      <div className="grid gap-3 grid-cols-3">
        <Stat label="Unchanged" value={eqs} />
        <Stat label="Added" value={adds} variant="add" />
        <Stat label="Removed" value={dels} variant="del" />
      </div>

      <div className="panel p-3 font-mono text-xs leading-relaxed overflow-auto max-h-[60vh]">
        {diff.map((d, i) => (
          <div
            key={i}
            className={
              d.type === 'add'
                ? 'bg-[color:color-mix(in_oklab,var(--color-accent-cyan-400)_15%,transparent)] px-2'
                : d.type === 'del'
                ? 'bg-[color:color-mix(in_oklab,var(--color-signal-red-500)_15%,transparent)] px-2 line-through opacity-80'
                : 'px-2'
            }
          >
            <span className="text-[color:var(--color-fg-dim)] select-none mr-2">{d.type === 'add' ? '+' : d.type === 'del' ? '−' : ' '}</span>
            {d.type === 'add' ? d.right : d.left}
          </div>
        ))}
      </div>
    </div>
  );
}

function Stat({ label, value, variant }: { label: string; value: number; variant?: 'add' | 'del' }) {
  const color = variant === 'add' ? 'var(--color-accent-cyan-500)' : variant === 'del' ? 'var(--color-signal-red-600)' : 'var(--color-ink-900)';
  return (
    <div className="panel p-3">
      <div className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">{label}</div>
      <div className="mt-1 font-mono text-xl" style={{ color }}>{value} lines</div>
    </div>
  );
}
