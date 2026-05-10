import { useMemo, useState } from 'react';

interface Example {
  id: string;
  input: string;
  output: string;
}

type Style = 'xml' | 'qa' | 'json' | 'markdown';

const DEFAULTS: Example[] = [
  { id: 'a', input: 'Translate to French: "good morning"', output: 'bonjour' },
  { id: 'b', input: 'Translate to French: "thank you"', output: 'merci' },
];

let nextId = 100;
const newId = () => 'fs-' + nextId++;

function emit(style: Style, examples: Example[], inputLabel: string, outputLabel: string): string {
  const cleanIn = inputLabel.trim() || 'Input';
  const cleanOut = outputLabel.trim() || 'Output';
  if (style === 'xml') {
    return examples
      .map(
        (e) =>
          `<example>\n  <${cleanIn.toLowerCase().replace(/\s+/g, '_')}>${e.input}</${cleanIn.toLowerCase().replace(/\s+/g, '_')}>\n  <${cleanOut.toLowerCase().replace(/\s+/g, '_')}>${e.output}</${cleanOut.toLowerCase().replace(/\s+/g, '_')}>\n</example>`,
      )
      .join('\n\n');
  }
  if (style === 'qa') {
    return examples.map((e) => `${cleanIn}: ${e.input}\n${cleanOut}: ${e.output}`).join('\n\n');
  }
  if (style === 'json') {
    return JSON.stringify(
      examples.map((e) => ({ [cleanIn.toLowerCase()]: e.input, [cleanOut.toLowerCase()]: e.output })),
      null,
      2,
    );
  }
  // markdown
  return examples
    .map((e, i) => `## Example ${i + 1}\n\n**${cleanIn}:** ${e.input}\n\n**${cleanOut}:** ${e.output}`)
    .join('\n\n');
}

export default function FewShotFormatter() {
  const [examples, setExamples] = useState<Example[]>(DEFAULTS);
  const [style, setStyle] = useState<Style>('xml');
  const [inputLabel, setInputLabel] = useState('Input');
  const [outputLabel, setOutputLabel] = useState('Output');

  const output = useMemo(() => emit(style, examples, inputLabel, outputLabel), [style, examples, inputLabel, outputLabel]);

  const update = (id: string, patch: Partial<Example>) =>
    setExamples((s) => s.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  const remove = (id: string) => setExamples((s) => s.filter((e) => e.id !== id));
  const add = () => setExamples((s) => [...s, { id: newId(), input: '', output: '' }]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <span className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">Style</span>
          <div className="inline-flex rounded-sm border border-[color:var(--color-border)] overflow-hidden text-sm font-mono">
            {(['xml', 'qa', 'json', 'markdown'] as Style[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStyle(s)}
                className={
                  'px-3 py-1.5 transition-colors ' +
                  (style === s
                    ? 'bg-[color:var(--color-ink-700)] text-[color:var(--color-paper-50)]'
                    : 'bg-[color:var(--color-paper-50)] text-[color:var(--color-fg-muted)]')
                }
              >
                {s.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={inputLabel}
            onChange={(e) => setInputLabel(e.target.value)}
            placeholder="Input label"
            className="panel px-2 py-1.5 font-mono text-sm bg-[color:var(--color-paper-50)] w-32"
          />
          <input
            type="text"
            value={outputLabel}
            onChange={(e) => setOutputLabel(e.target.value)}
            placeholder="Output label"
            className="panel px-2 py-1.5 font-mono text-sm bg-[color:var(--color-paper-50)] w-32"
          />
        </div>
      </div>

      <ol className="space-y-2">
        {examples.map((e, i) => (
          <li key={e.id} className="panel p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">Example {i + 1}</span>
              <button type="button" onClick={() => remove(e.id)} className="text-xs font-mono text-[color:var(--color-signal-red-600)]">remove</button>
            </div>
            <div className="grid gap-2 md:grid-cols-2">
              <textarea
                value={e.input}
                onChange={(ev) => update(e.id, { input: ev.target.value })}
                placeholder={inputLabel}
                rows={2}
                spellCheck={false}
                className="panel p-2 font-mono text-sm bg-[color:var(--color-paper-50)]"
              />
              <textarea
                value={e.output}
                onChange={(ev) => update(e.id, { output: ev.target.value })}
                placeholder={outputLabel}
                rows={2}
                spellCheck={false}
                className="panel p-2 font-mono text-sm bg-[color:var(--color-paper-50)]"
              />
            </div>
          </li>
        ))}
      </ol>

      <button
        type="button"
        onClick={add}
        className="panel w-full p-2 text-sm font-mono text-[color:var(--color-fg-muted)] hover:border-[color:var(--color-accent-cyan-400)] hover:text-[color:var(--color-fg)]"
      >
        + Add example
      </button>

      <div>
        <div className="flex items-baseline justify-between mb-1.5">
          <span className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">Formatted output</span>
          {output && (
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(output)}
              className="text-xs font-mono text-[color:var(--color-accent-cyan-500)] hover:text-[color:var(--color-accent-cyan-600)]"
            >
              Copy
            </button>
          )}
        </div>
        <pre className="panel p-3 font-mono text-xs leading-relaxed overflow-x-auto whitespace-pre-wrap"><code>{output}</code></pre>
      </div>
    </div>
  );
}
