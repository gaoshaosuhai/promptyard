import { useMemo, useState } from 'react';

const SAMPLE = `{
  "name": "search_documents",
  "description": "Full-text search across the user's personal document index.",
  "inputSchema": {
    "type": "object",
    "properties": {
      "query": { "type": "string", "description": "The search query" },
      "limit": { "type": "integer", "minimum": 1, "maximum": 50, "default": 10 }
    },
    "required": ["query"],
    "additionalProperties": false
  }
}`;

interface Issue {
  level: 'error' | 'warn' | 'info';
  message: string;
}

function validate(json: string): Issue[] {
  const issues: Issue[] = [];
  let parsed: any;
  try {
    parsed = JSON.parse(json);
  } catch (e) {
    return [{ level: 'error', message: 'Not valid JSON: ' + (e as Error).message }];
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return [{ level: 'error', message: 'Top-level must be a JSON object describing a single MCP tool.' }];
  }

  const name = parsed.name;
  if (typeof name !== 'string' || name.length === 0) issues.push({ level: 'error', message: 'Missing required field "name" (string).' });
  else {
    if (!/^[a-zA-Z][a-zA-Z0-9_-]{0,63}$/.test(name)) issues.push({ level: 'error', message: '"name" must start with a letter and contain only [a-zA-Z0-9_-], up to 64 chars.' });
  }

  if (typeof parsed.description !== 'string' || parsed.description.trim().length === 0) {
    issues.push({ level: 'error', message: 'Missing required field "description" (non-empty string).' });
  } else if (parsed.description.length < 20) {
    issues.push({ level: 'warn', message: 'Description is short (< 20 chars). The model picks tools based on description; write something specific.' });
  }

  const schema = parsed.inputSchema;
  if (schema === undefined) {
    issues.push({ level: 'error', message: 'Missing required field "inputSchema". Must be a JSON Schema object.' });
  } else if (typeof schema !== 'object' || schema === null) {
    issues.push({ level: 'error', message: '"inputSchema" must be an object.' });
  } else {
    if (schema.type !== 'object') issues.push({ level: 'error', message: '"inputSchema.type" must be "object".' });
    if (schema.properties && typeof schema.properties !== 'object') {
      issues.push({ level: 'error', message: '"inputSchema.properties" must be an object.' });
    }
    if (schema.required && !Array.isArray(schema.required)) {
      issues.push({ level: 'error', message: '"inputSchema.required" must be an array.' });
    }
    if (schema.required && schema.properties) {
      for (const r of schema.required) {
        if (typeof r === 'string' && !(r in schema.properties)) {
          issues.push({ level: 'error', message: `"required" includes "${r}" but it isn't in "properties".` });
        }
      }
    }
    if (schema.additionalProperties === undefined) {
      issues.push({ level: 'info', message: 'Consider setting "additionalProperties": false for stricter validation. Some clients require it.' });
    }

    if (schema.properties && typeof schema.properties === 'object') {
      for (const [propName, propSchema] of Object.entries(schema.properties)) {
        if (!propSchema || typeof propSchema !== 'object') continue;
        const ps = propSchema as any;
        if (!ps.description) {
          issues.push({ level: 'warn', message: `Property "${propName}" has no description. Models use these heavily.` });
        }
        if (ps.type === undefined && ps.enum === undefined && ps.oneOf === undefined && ps.anyOf === undefined && ps.$ref === undefined) {
          issues.push({ level: 'warn', message: `Property "${propName}" has no type/enum/$ref. Add a type for predictable validation.` });
        }
      }
    }
  }

  // Unknown top-level fields
  const allowed = new Set(['name', 'description', 'inputSchema', 'annotations']);
  for (const k of Object.keys(parsed)) {
    if (!allowed.has(k)) issues.push({ level: 'info', message: `Unknown top-level field "${k}". MCP tool spec recognises name / description / inputSchema / annotations.` });
  }

  return issues;
}

export default function McpToolValidator() {
  const [raw, setRaw] = useState(SAMPLE);
  const issues = useMemo(() => validate(raw), [raw]);

  const errors = issues.filter((i) => i.level === 'error');
  const warns = issues.filter((i) => i.level === 'warn');
  const infos = issues.filter((i) => i.level === 'info');

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="mtv-input" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">
          MCP tool definition (JSON)
        </label>
        <textarea
          id="mtv-input"
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          spellCheck={false}
          className="w-full h-[28rem] panel p-3 font-mono text-xs leading-relaxed resize-y"
        />
      </div>

      <div className="grid gap-3 grid-cols-3">
        <Stat label="Errors" value={errors.length} variant={errors.length > 0 ? 'bad' : 'ok'} />
        <Stat label="Warnings" value={warns.length} variant={warns.length > 0 ? 'warn' : 'ok'} />
        <Stat label="Info" value={infos.length} />
      </div>

      <div className="space-y-2">
        {issues.length === 0 ? (
          <div className="panel p-4 text-sm">
            <span className="text-[color:var(--color-accent-cyan-500)] font-mono uppercase text-xs">Valid</span>
            <span className="ml-2 text-[color:var(--color-fg)]">Tool definition looks good.</span>
          </div>
        ) : (
          issues.map((iss, i) => (
            <div
              key={i}
              className="panel p-3"
              style={{
                borderLeftWidth: '3px',
                borderLeftColor:
                  iss.level === 'error'
                    ? 'var(--color-signal-red-500)'
                    : iss.level === 'warn'
                    ? 'var(--color-signal-red-400)'
                    : 'var(--color-accent-cyan-400)',
              }}
            >
              <span
                className="text-xs uppercase font-mono tracking-wide mr-2"
                style={{
                  color:
                    iss.level === 'error'
                      ? 'var(--color-signal-red-600)'
                      : iss.level === 'warn'
                      ? 'var(--color-signal-red-500)'
                      : 'var(--color-accent-cyan-500)',
                }}
              >
                {iss.level}
              </span>
              <span className="text-sm text-[color:var(--color-fg)]">{iss.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, variant }: { label: string; value: number; variant?: 'ok' | 'warn' | 'bad' }) {
  const color =
    variant === 'bad' ? 'var(--color-signal-red-600)' : variant === 'warn' ? 'var(--color-signal-red-500)' : 'var(--color-ink-900)';
  return (
    <div className="panel p-3">
      <div className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">{label}</div>
      <div className="mt-1 font-mono text-xl" style={{ color }}>{value}</div>
    </div>
  );
}
