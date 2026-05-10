import { useMemo, useState } from 'react';

interface Variable {
  id: string;
  name: string;
  value: string;
}

const DEFAULT_TEMPLATE = `You are a {{role}} reviewing {{language}} code.

Goal: {{goal}}

Code to review:
{{code}}

Respond with concrete suggestions referencing line numbers.`;

const DEFAULT_VARS: Variable[] = [
  { id: 'r', name: 'role', value: 'senior backend engineer' },
  { id: 'l', name: 'language', value: 'TypeScript' },
  { id: 'g', name: 'goal', value: 'flag bugs and unclear naming' },
  { id: 'c', name: 'code', value: 'function fetch(u) { return f(u).then(r => r.json()) }' },
];

let nextId = 100;
const newId = () => 'v-' + nextId++;

function findVarsInTemplate(template: string): string[] {
  const re = /\{\{\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*\}\}/g;
  const found = new Set<string>();
  let m;
  while ((m = re.exec(template)) !== null) found.add(m[1]);
  return Array.from(found);
}

function applyVars(template: string, vars: Variable[]): string {
  let out = template;
  for (const v of vars) {
    out = out.replace(new RegExp(`\\{\\{\\s*${v.name}\\s*\\}\\}`, 'g'), v.value);
  }
  return out;
}

export default function PromptBuilder() {
  const [template, setTemplate] = useState(DEFAULT_TEMPLATE);
  const [vars, setVars] = useState<Variable[]>(DEFAULT_VARS);

  const referenced = useMemo(() => findVarsInTemplate(template), [template]);
  const declared = vars.map((v) => v.name).filter(Boolean);
  const missing = referenced.filter((r) => !declared.includes(r));
  const unused = declared.filter((d) => d && !referenced.includes(d));

  const rendered = useMemo(() => applyVars(template, vars), [template, vars]);

  const update = (id: string, patch: Partial<Variable>) =>
    setVars((s) => s.map((v) => (v.id === id ? { ...v, ...patch } : v)));
  const remove = (id: string) => setVars((s) => s.filter((v) => v.id !== id));
  const add = () => setVars((s) => [...s, { id: newId(), name: '', value: '' }]);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 lg:grid-cols-2">
        <div>
          <label htmlFor="pb-template" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">
            Template (use <code>{`{{name}}`}</code> for variables)
          </label>
          <textarea
            id="pb-template"
            value={template}
            onChange={(e) => setTemplate(e.target.value)}
            spellCheck={false}
            className="w-full h-[28rem] panel p-3 font-mono text-xs leading-relaxed resize-y"
          />
          <div className="mt-1 text-xs font-mono text-[color:var(--color-fg-dim)]">
            Referenced: {referenced.length === 0 ? '—' : referenced.join(', ')}
          </div>
          {missing.length > 0 && (
            <p className="mt-1 text-xs font-mono text-[color:var(--color-signal-red-500)]">
              Missing variables: {missing.join(', ')}
            </p>
          )}
          {unused.length > 0 && (
            <p className="mt-1 text-xs font-mono text-[color:var(--color-fg-dim)]">
              Declared but unused: {unused.join(', ')}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-baseline justify-between mb-1.5">
            <span className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">Rendered prompt</span>
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(rendered)}
              className="text-xs font-mono text-[color:var(--color-accent-cyan-500)] hover:text-[color:var(--color-accent-cyan-600)]"
            >
              Copy
            </button>
          </div>
          <pre className="panel p-3 font-mono text-xs leading-relaxed h-72 overflow-auto whitespace-pre-wrap">{rendered}</pre>
          <div className="mt-1 text-xs font-mono text-[color:var(--color-fg-dim)]">
            {rendered.length.toLocaleString()} chars
          </div>
        </div>
      </div>

      <div>
        <span className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-2">Variables</span>
        <ul className="space-y-2">
          {vars.map((v) => {
            const isMissing = !v.name || !referenced.includes(v.name);
            return (
              <li key={v.id} className="panel p-2 flex flex-wrap items-start gap-2">
                <input
                  type="text"
                  value={v.name}
                  onChange={(e) => update(v.id, { name: e.target.value })}
                  placeholder="name"
                  className="panel px-2 py-1 font-mono text-sm bg-[color:var(--color-paper-50)] w-40"
                />
                <textarea
                  value={v.value}
                  onChange={(e) => update(v.id, { value: e.target.value })}
                  placeholder="value"
                  rows={1}
                  spellCheck={false}
                  className="panel p-2 font-mono text-sm bg-[color:var(--color-paper-50)] flex-grow min-w-[200px]"
                />
                <button type="button" onClick={() => remove(v.id)} className="text-xs font-mono text-[color:var(--color-signal-red-600)] py-1 px-2">
                  remove
                </button>
                {isMissing && v.name && (
                  <span className="text-xs font-mono text-[color:var(--color-fg-dim)]">unused</span>
                )}
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          onClick={add}
          className="mt-2 panel w-full p-2 text-sm font-mono text-[color:var(--color-fg-muted)] hover:border-[color:var(--color-accent-cyan-400)] hover:text-[color:var(--color-fg)]"
        >
          + Add variable
        </button>
      </div>
    </div>
  );
}
