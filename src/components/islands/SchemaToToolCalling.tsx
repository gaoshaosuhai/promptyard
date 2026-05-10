import { useMemo, useState } from 'react';

type Target = 'openai' | 'anthropic';

const SAMPLE_SCHEMA = `{
  "type": "object",
  "properties": {
    "city": {
      "type": "string",
      "description": "City name, e.g. 'San Francisco'"
    },
    "unit": {
      "type": "string",
      "enum": ["celsius", "fahrenheit"],
      "default": "celsius"
    }
  },
  "required": ["city"],
  "additionalProperties": false
}`;

interface ConverterProps {
  defaultTarget: Target;
  showTargetToggle?: boolean;
}

function emit(target: Target, name: string, description: string, parsed: unknown, strict: boolean): string {
  if (target === 'openai') {
    const fn: Record<string, unknown> = { name, description };
    fn.parameters = parsed;
    if (strict) fn.strict = true;
    return JSON.stringify({ type: 'function', function: fn }, null, 2);
  }
  return JSON.stringify(
    {
      name,
      description,
      input_schema: parsed,
    },
    null,
    2,
  );
}

export default function SchemaToToolCalling({ defaultTarget, showTargetToggle = true }: ConverterProps) {
  const [target, setTarget] = useState<Target>(defaultTarget);
  const [name, setName] = useState('get_weather');
  const [description, setDescription] = useState('Look up the current weather for a city.');
  const [schema, setSchema] = useState(SAMPLE_SCHEMA);
  const [strict, setStrict] = useState(true);

  const result = useMemo<{ output: string; error: string }>(() => {
    if (!schema.trim()) return { output: '', error: '' };
    try {
      const parsed = JSON.parse(schema);
      return { output: emit(target, name.trim() || 'unnamed_tool', description.trim(), parsed, strict), error: '' };
    } catch (err) {
      return { output: '', error: 'Schema is not valid JSON: ' + (err as Error).message };
    }
  }, [target, name, description, schema, strict]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        {showTargetToggle && (
          <div>
            <span className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">Target</span>
            <div className="inline-flex rounded-sm border border-[color:var(--color-border)] overflow-hidden text-sm font-mono">
              <button
                type="button"
                onClick={() => setTarget('openai')}
                className={'px-4 py-2 transition-colors ' + (target === 'openai' ? 'bg-[color:var(--color-ink-700)] text-[color:var(--color-paper-50)]' : 'bg-[color:var(--color-paper-50)] text-[color:var(--color-fg-muted)]')}
              >
                OpenAI
              </button>
              <button
                type="button"
                onClick={() => setTarget('anthropic')}
                className={'px-4 py-2 transition-colors ' + (target === 'anthropic' ? 'bg-[color:var(--color-ink-700)] text-[color:var(--color-paper-50)]' : 'bg-[color:var(--color-paper-50)] text-[color:var(--color-fg-muted)]')}
              >
                Anthropic
              </button>
            </div>
          </div>
        )}
        <div className="grow min-w-[180px]">
          <label htmlFor="ts-name" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">Tool name</label>
          <input
            id="ts-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="snake_case_name"
            className="panel w-full px-3 py-2 font-mono text-sm bg-[color:var(--color-paper-50)]"
          />
        </div>
        {target === 'openai' && (
          <label className="text-xs font-mono text-[color:var(--color-fg-muted)] flex items-center gap-2 select-none">
            <input type="checkbox" checked={strict} onChange={(e) => setStrict(e.target.checked)} />
            strict mode
          </label>
        )}
      </div>

      <div>
        <label htmlFor="ts-desc" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">Description</label>
        <input
          id="ts-desc"
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What does this tool do?"
          className="panel w-full px-3 py-2 font-mono text-sm bg-[color:var(--color-paper-50)]"
        />
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div>
          <label htmlFor="ts-schema" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">JSON Schema (parameters)</label>
          <textarea
            id="ts-schema"
            value={schema}
            onChange={(e) => setSchema(e.target.value)}
            spellCheck={false}
            className="w-full h-[28rem] panel p-3 font-mono text-xs leading-relaxed resize-y"
          />
        </div>
        <div>
          <div className="flex items-baseline justify-between mb-1.5">
            <label className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">{target === 'openai' ? 'OpenAI tool definition' : 'Anthropic tool definition'}</label>
            {result.output && (
              <button
                type="button"
                onClick={() => navigator.clipboard.writeText(result.output)}
                className="text-xs font-mono text-[color:var(--color-accent-cyan-500)] hover:text-[color:var(--color-accent-cyan-600)]"
              >
                Copy
              </button>
            )}
          </div>
          <textarea
            value={result.output}
            readOnly
            className="w-full h-[28rem] panel p-3 font-mono text-xs leading-relaxed resize-y bg-[color:var(--color-bg-soft)]"
          />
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
