import { useMemo, useState } from 'react';

interface Section {
  id: string;
  tag: string;
  body: string;
}

const DEFAULTS: Section[] = [
  { id: 'a', tag: 'instructions', body: 'You are a senior code reviewer. Be concise and specific.' },
  { id: 'b', tag: 'guidelines', body: '- Flag security and correctness issues first.\n- Skip style nits unless they hide bugs.\n- Quote the file:line you\'re referring to.' },
  { id: 'c', tag: 'context', body: '<source-file path="src/auth.ts">\n... full file pasted here ...\n</source-file>' },
];

const RESERVED = new Set(['system']);

function escapeForXml(content: string): string {
  // Anthropic's own examples don't escape, but if user content contains </tag> we should warn.
  return content;
}

function emit(sections: Section[]): string {
  return sections
    .filter((s) => s.tag.trim() && s.body.trim())
    .map((s) => {
      const tag = s.tag.trim();
      return `<${tag}>\n${escapeForXml(s.body.trim())}\n</${tag}>`;
    })
    .join('\n\n');
}

let nextId = 100;
const newId = () => 'id-' + nextId++;

export default function AnthropicXmlTagger() {
  const [sections, setSections] = useState<Section[]>(DEFAULTS);

  const output = useMemo(() => emit(sections), [sections]);

  const update = (id: string, patch: Partial<Section>) => {
    setSections((s) => s.map((sec) => (sec.id === id ? { ...sec, ...patch } : sec)));
  };

  const remove = (id: string) => setSections((s) => s.filter((sec) => sec.id !== id));
  const add = () => setSections((s) => [...s, { id: newId(), tag: 'section', body: '' }]);
  const move = (id: string, dir: -1 | 1) => {
    setSections((s) => {
      const i = s.findIndex((sec) => sec.id === id);
      if (i < 0) return s;
      const j = i + dir;
      if (j < 0 || j >= s.length) return s;
      const copy = s.slice();
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });
  };

  return (
    <div className="space-y-4">
      <ol className="space-y-3">
        {sections.map((sec, i) => {
          const tagWarn = RESERVED.has(sec.tag.trim().toLowerCase()) || /\s/.test(sec.tag);
          const bodyContainsClose = sec.body.includes('</' + sec.tag.trim() + '>');
          return (
            <li key={sec.id} className="panel p-3">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">Section {i + 1}</span>
                <input
                  type="text"
                  value={sec.tag}
                  onChange={(e) => update(sec.id, { tag: e.target.value })}
                  placeholder="tag-name"
                  className="panel px-2 py-1 font-mono text-sm bg-[color:var(--color-paper-50)] flex-grow max-w-xs"
                />
                {tagWarn && <span className="text-xs text-[color:var(--color-signal-red-500)] font-mono">avoid</span>}
                <div className="ml-auto flex gap-1">
                  <button type="button" onClick={() => move(sec.id, -1)} disabled={i === 0} className="text-xs font-mono px-2 py-1 disabled:opacity-30">↑</button>
                  <button type="button" onClick={() => move(sec.id, 1)} disabled={i === sections.length - 1} className="text-xs font-mono px-2 py-1 disabled:opacity-30">↓</button>
                  <button type="button" onClick={() => remove(sec.id)} className="text-xs font-mono px-2 py-1 text-[color:var(--color-signal-red-600)]">remove</button>
                </div>
              </div>
              <textarea
                value={sec.body}
                onChange={(e) => update(sec.id, { body: e.target.value })}
                placeholder="Section contents…"
                spellCheck={false}
                className="w-full h-28 panel p-2 font-mono text-xs leading-relaxed resize-y"
              />
              {bodyContainsClose && (
                <p className="mt-1 text-xs text-[color:var(--color-signal-red-500)] font-mono">
                  Body contains <code>{`</${sec.tag.trim()}>`}</code> — Claude may close the tag early. Consider renaming or escaping.
                </p>
              )}
            </li>
          );
        })}
      </ol>

      <button
        type="button"
        onClick={add}
        className="panel w-full p-3 text-sm font-mono text-[color:var(--color-fg-muted)] hover:border-[color:var(--color-accent-cyan-400)] hover:text-[color:var(--color-fg)]"
      >
        + Add section
      </button>

      <div>
        <div className="flex items-baseline justify-between mb-1.5">
          <span className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">Output</span>
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(output)}
            className="text-xs font-mono text-[color:var(--color-accent-cyan-500)] hover:text-[color:var(--color-accent-cyan-600)]"
          >
            Copy
          </button>
        </div>
        <pre className="panel p-3 font-mono text-xs leading-relaxed overflow-x-auto whitespace-pre-wrap"><code>{output}</code></pre>
      </div>
    </div>
  );
}
