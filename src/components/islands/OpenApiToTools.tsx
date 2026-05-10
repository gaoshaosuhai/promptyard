import { useMemo, useState } from 'react';
import yaml from 'yaml';

type Target = 'openai' | 'anthropic';

const SAMPLE = `openapi: 3.1.0
info:
  title: Weather API
  version: 1.0.0
paths:
  /weather/{city}:
    get:
      operationId: get_weather
      summary: Get the current weather for a city.
      parameters:
        - name: city
          in: path
          required: true
          schema:
            type: string
        - name: unit
          in: query
          schema:
            type: string
            enum: [celsius, fahrenheit]
            default: celsius
      responses:
        '200':
          description: OK
  /weather/forecast:
    post:
      operationId: forecast
      summary: Multi-day forecast for a city.
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                city: { type: string }
                days: { type: integer, minimum: 1, maximum: 14 }
              required: [city, days]
      responses:
        '200': { description: OK }
`;

interface Operation {
  name: string;
  description: string;
  schema: Record<string, unknown>;
}

function parseOpenApi(raw: string): Operation[] {
  let doc: any;
  try {
    doc = JSON.parse(raw);
  } catch {
    doc = yaml.parse(raw);
  }
  if (!doc || typeof doc !== 'object' || !doc.paths) {
    throw new Error('Document has no `paths` — is this a valid OpenAPI spec?');
  }
  const ops: Operation[] = [];
  for (const [path, item] of Object.entries(doc.paths)) {
    if (!item || typeof item !== 'object') continue;
    for (const verb of ['get', 'post', 'put', 'patch', 'delete'] as const) {
      const op = (item as any)[verb];
      if (!op) continue;
      const properties: Record<string, unknown> = {};
      const required: string[] = [];

      // path + query parameters
      const params: any[] = (op.parameters || []).concat((item as any).parameters || []);
      for (const p of params) {
        if (!p || !p.name || !p.schema) continue;
        properties[p.name] = { ...p.schema, ...(p.description ? { description: p.description } : {}) };
        if (p.required) required.push(p.name);
      }

      // request body (application/json only)
      const bodySchema = op.requestBody?.content?.['application/json']?.schema;
      if (bodySchema && bodySchema.type === 'object' && bodySchema.properties) {
        for (const [k, v] of Object.entries(bodySchema.properties)) properties[k] = v;
        if (Array.isArray(bodySchema.required)) for (const r of bodySchema.required) required.push(r);
      }

      const schema = {
        type: 'object',
        properties,
        ...(required.length ? { required: Array.from(new Set(required)) } : {}),
        additionalProperties: false,
      };

      const name =
        op.operationId ||
        (verb + '_' + path.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '')).slice(0, 64);

      ops.push({
        name,
        description: op.summary || op.description || `${verb.toUpperCase()} ${path}`,
        schema,
      });
    }
  }
  return ops;
}

function emit(target: Target, ops: Operation[]): string {
  if (target === 'openai') {
    return JSON.stringify(
      ops.map((o) => ({
        type: 'function',
        function: {
          name: o.name,
          description: o.description,
          parameters: o.schema,
        },
      })),
      null,
      2,
    );
  }
  return JSON.stringify(
    ops.map((o) => ({
      name: o.name,
      description: o.description,
      input_schema: o.schema,
    })),
    null,
    2,
  );
}

export default function OpenApiToTools() {
  const [raw, setRaw] = useState(SAMPLE);
  const [target, setTarget] = useState<Target>('openai');

  const result = useMemo<{ ops: Operation[]; output: string; error: string }>(() => {
    if (!raw.trim()) return { ops: [], output: '', error: '' };
    try {
      const ops = parseOpenApi(raw);
      return { ops, output: emit(target, ops), error: '' };
    } catch (e) {
      return { ops: [], output: '', error: (e as Error).message };
    }
  }, [raw, target]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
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
        <span className="ml-auto text-xs font-mono text-[color:var(--color-fg-dim)]">
          {result.ops.length} operation{result.ops.length === 1 ? '' : 's'} extracted
        </span>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div>
          <label htmlFor="oa-input" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">OpenAPI 3.x (YAML or JSON)</label>
          <textarea
            id="oa-input"
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            spellCheck={false}
            className="w-full h-96 panel p-3 font-mono text-xs leading-relaxed resize-y"
          />
        </div>
        <div>
          <div className="flex items-baseline justify-between mb-1.5">
            <label className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">{target === 'openai' ? 'OpenAI tools array' : 'Anthropic tools array'}</label>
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
            className="w-full h-96 panel p-3 font-mono text-xs leading-relaxed resize-y bg-[color:var(--color-bg-soft)]"
          />
        </div>
      </div>

      {result.error && (
        <div role="alert" className="panel p-3 border-[color:var(--color-signal-red-500)]">
          <p className="text-sm text-[color:var(--color-signal-red-600)] font-mono">{result.error}</p>
        </div>
      )}

      <p className="text-xs font-mono text-[color:var(--color-fg-muted)]">
        Extracts <code>application/json</code> request bodies + path/query parameters. Other content types (form data, multipart, octet-stream) are skipped. <code>$ref</code>s are not yet resolved — inline your shared schemas first.
      </p>
    </div>
  );
}
