import { useMemo, useState } from 'react';

interface SseEvent {
  index: number;
  event?: string;
  data: string;
  id?: string;
  retry?: number;
  parsed?: unknown;
  parseError?: string;
}

const SAMPLE = `data: {"choices":[{"delta":{"role":"assistant"}}]}

data: {"choices":[{"delta":{"content":"Hello"}}]}

data: {"choices":[{"delta":{"content":", world"}}]}

data: {"choices":[{"delta":{"content":"!"}}]}

data: [DONE]

`;

function parse(raw: string): SseEvent[] {
  // SSE event boundary is a blank line. Each event is a sequence of lines.
  const events: SseEvent[] = [];
  // Normalise CRLF, then split on blank lines.
  const blocks = raw.replace(/\r\n/g, '\n').split(/\n\n+/);
  let idx = 0;
  for (const block of blocks) {
    if (!block.trim()) continue;
    const ev: SseEvent = { index: idx++, data: '' };
    const dataLines: string[] = [];
    for (const line of block.split('\n')) {
      if (line.startsWith(':')) continue; // comment
      const colon = line.indexOf(':');
      const field = colon === -1 ? line : line.slice(0, colon);
      let value = colon === -1 ? '' : line.slice(colon + 1);
      if (value.startsWith(' ')) value = value.slice(1);
      if (field === 'data') dataLines.push(value);
      else if (field === 'event') ev.event = value;
      else if (field === 'id') ev.id = value;
      else if (field === 'retry') ev.retry = Number(value);
    }
    ev.data = dataLines.join('\n');
    if (ev.data && ev.data !== '[DONE]') {
      try {
        ev.parsed = JSON.parse(ev.data);
      } catch (err) {
        ev.parseError = (err as Error).message;
      }
    }
    events.push(ev);
  }
  return events;
}

function reconstructText(events: SseEvent[]): string {
  // Best-effort: find common chat-completion delta paths.
  let out = '';
  for (const e of events) {
    const p: any = e.parsed;
    if (!p) continue;
    // OpenAI chat completions stream
    if (p.choices?.[0]?.delta?.content) out += p.choices[0].delta.content;
    // Anthropic messages stream
    else if (p.type === 'content_block_delta' && p.delta?.text) out += p.delta.text;
    // Gemini streamGenerateContent
    else if (p.candidates?.[0]?.content?.parts?.[0]?.text) out += p.candidates[0].content.parts[0].text;
  }
  return out;
}

export default function SseViewer() {
  const [raw, setRaw] = useState(SAMPLE);

  const events = useMemo(() => parse(raw), [raw]);
  const reconstructed = useMemo(() => reconstructText(events), [events]);
  const errors = events.filter((e) => e.parseError);

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="sse-input" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">
          Raw SSE response (paste from <code>curl</code> or DevTools)
        </label>
        <textarea
          id="sse-input"
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          spellCheck={false}
          className="w-full h-80 panel p-3 font-mono text-xs leading-relaxed resize-y"
        />
      </div>

      <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
        <Stat label="Events" value={events.length.toString()} highlight />
        <Stat label="Parse errors" value={errors.length.toString()} bad={errors.length > 0} />
        <Stat label="With JSON data" value={events.filter((e) => e.parsed).length.toString()} />
        <Stat label="Reconstructed chars" value={reconstructed.length.toString()} />
      </div>

      {reconstructed && (
        <div className="panel p-4">
          <div className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] mb-2">Reconstructed text</div>
          <p className="leading-relaxed whitespace-pre-wrap">{reconstructed}</p>
        </div>
      )}

      <div>
        <div className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] mb-2">Events</div>
        <ol className="space-y-2">
          {events.map((e) => (
            <li key={e.index} className="panel p-3">
              <div className="flex items-baseline gap-2 text-xs font-mono text-[color:var(--color-fg-muted)]">
                <span>#{e.index}</span>
                {e.event && <span className="text-[color:var(--color-accent-cyan-500)]">event: {e.event}</span>}
                {e.id && <span>id: {e.id}</span>}
                {e.retry !== undefined && <span>retry: {e.retry}</span>}
                {e.parseError && <span className="text-[color:var(--color-signal-red-500)]">parse error</span>}
              </div>
              {e.parsed ? (
                <pre className="mt-2 text-xs overflow-x-auto"><code>{JSON.stringify(e.parsed, null, 2)}</code></pre>
              ) : (
                <pre className="mt-2 text-xs overflow-x-auto"><code>{e.data}</code></pre>
              )}
              {e.parseError && (
                <p className="mt-1 text-xs text-[color:var(--color-signal-red-600)]">{e.parseError}</p>
              )}
            </li>
          ))}
          {events.length === 0 && (
            <li className="text-sm text-[color:var(--color-fg-dim)]">No events yet — paste a response to start.</li>
          )}
        </ol>
      </div>
    </div>
  );
}

function Stat({ label, value, highlight = false, bad = false }: { label: string; value: string; highlight?: boolean; bad?: boolean }) {
  const color = bad ? 'var(--color-signal-red-600)' : highlight ? 'var(--color-ink-900)' : 'var(--color-fg)';
  return (
    <div className="panel p-3">
      <div className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">{label}</div>
      <div className={'mt-1 font-mono ' + (highlight ? 'text-2xl' : 'text-lg')} style={{ color }}>{value}</div>
    </div>
  );
}
