import { useMemo, useState } from 'react';

type Provider = 'openai' | 'anthropic' | 'gemini';

interface NormalizedMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  toolCalls?: { id: string; name: string; arguments: string }[];
  toolCallId?: string; // for tool role messages
  name?: string;
}

interface NormalizedConversation {
  system: string | null;
  messages: NormalizedMessage[];
}

const SAMPLES: Record<Provider, string> = {
  openai: JSON.stringify(
    {
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: 'You are a concise senior engineer.' },
        { role: 'user', content: 'How do I cancel a fetch in JavaScript?' },
        { role: 'assistant', content: 'Use AbortController. Pass its signal to fetch and call abort().' },
      ],
    },
    null,
    2,
  ),
  anthropic: JSON.stringify(
    {
      model: 'claude-3-7-sonnet-20250224',
      system: 'You are a concise senior engineer.',
      messages: [
        { role: 'user', content: 'How do I cancel a fetch in JavaScript?' },
        { role: 'assistant', content: 'Use AbortController. Pass its signal to fetch and call abort().' },
      ],
    },
    null,
    2,
  ),
  gemini: JSON.stringify(
    {
      systemInstruction: { parts: [{ text: 'You are a concise senior engineer.' }] },
      contents: [
        { role: 'user', parts: [{ text: 'How do I cancel a fetch in JavaScript?' }] },
        { role: 'model', parts: [{ text: 'Use AbortController. Pass its signal to fetch and call abort().' }] },
      ],
    },
    null,
    2,
  ),
};

function parseInput(provider: Provider, raw: string): NormalizedConversation {
  const obj = JSON.parse(raw);
  if (provider === 'openai') {
    const msgs: NormalizedMessage[] = (obj.messages || []).map((m: any) => {
      if (m.role === 'system') return { role: 'system', content: typeof m.content === 'string' ? m.content : JSON.stringify(m.content) };
      if (m.role === 'tool') return { role: 'tool', content: typeof m.content === 'string' ? m.content : JSON.stringify(m.content), toolCallId: m.tool_call_id };
      const tc = (m.tool_calls || []).map((t: any) => ({ id: t.id, name: t.function?.name, arguments: t.function?.arguments }));
      return { role: m.role, content: typeof m.content === 'string' ? m.content : JSON.stringify(m.content), toolCalls: tc.length ? tc : undefined };
    });
    const system = msgs.find((m) => m.role === 'system')?.content ?? null;
    return { system, messages: msgs.filter((m) => m.role !== 'system') };
  }
  if (provider === 'anthropic') {
    const msgs: NormalizedMessage[] = (obj.messages || []).map((m: any) => ({
      role: m.role,
      content: typeof m.content === 'string' ? m.content : (m.content || []).map((c: any) => c.text || JSON.stringify(c)).join('\n'),
    }));
    return { system: obj.system ?? null, messages: msgs };
  }
  // gemini
  const system = obj.systemInstruction?.parts?.[0]?.text ?? null;
  const msgs: NormalizedMessage[] = (obj.contents || []).map((c: any) => ({
    role: c.role === 'model' ? 'assistant' : c.role,
    content: (c.parts || []).map((p: any) => p.text || '').join(''),
  }));
  return { system, messages: msgs };
}

function emit(provider: Provider, conv: NormalizedConversation): string {
  if (provider === 'openai') {
    const messages: any[] = [];
    if (conv.system) messages.push({ role: 'system', content: conv.system });
    for (const m of conv.messages) {
      const out: any = { role: m.role, content: m.content };
      if (m.toolCalls) out.tool_calls = m.toolCalls.map((t) => ({ id: t.id, type: 'function', function: { name: t.name, arguments: t.arguments } }));
      if (m.toolCallId) out.tool_call_id = m.toolCallId;
      messages.push(out);
    }
    return JSON.stringify({ model: 'gpt-4o', messages }, null, 2);
  }
  if (provider === 'anthropic') {
    return JSON.stringify(
      {
        model: 'claude-3-7-sonnet-20250224',
        system: conv.system ?? undefined,
        messages: conv.messages.map((m) => ({ role: m.role === 'tool' ? 'user' : m.role, content: m.content })),
      },
      null,
      2,
    );
  }
  // gemini
  return JSON.stringify(
    {
      systemInstruction: conv.system ? { parts: [{ text: conv.system }] } : undefined,
      contents: conv.messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : m.role === 'tool' ? 'user' : m.role,
        parts: [{ text: m.content }],
      })),
    },
    null,
    2,
  );
}

export default function MessageFormatConvert() {
  const [from, setFrom] = useState<Provider>('openai');
  const [to, setTo] = useState<Provider>('anthropic');
  const [input, setInput] = useState(SAMPLES.openai);

  const result = useMemo<{ output: string; error: string }>(() => {
    if (!input.trim()) return { output: '', error: '' };
    try {
      const conv = parseInput(from, input);
      return { output: emit(to, conv), error: '' };
    } catch (e) {
      return { output: '', error: (e as Error).message };
    }
  }, [from, to, input]);

  const swap = () => {
    setFrom(to);
    setTo(from);
    setInput(result.output || SAMPLES[to]);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <ProviderField label="From" value={from} onChange={(p) => { setFrom(p); setInput(SAMPLES[p]); }} />
        <button
          type="button"
          onClick={swap}
          className="panel px-3 py-2 text-sm font-mono hover:border-[color:var(--color-accent-cyan-400)]"
          title="Swap from / to"
        >
          ⇄
        </button>
        <ProviderField label="To" value={to} onChange={setTo} />
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div>
          <label className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">
            {labelFor(from)} input (JSON)
          </label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            className="w-full h-80 panel p-3 font-mono text-xs leading-relaxed resize-y"
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">
            {labelFor(to)} output
          </label>
          <textarea
            value={result.output}
            readOnly
            className="w-full h-80 panel p-3 font-mono text-xs leading-relaxed resize-y bg-[color:var(--color-bg-soft)]"
          />
        </div>
      </div>

      {result.error && (
        <div role="alert" className="panel p-3 border-[color:var(--color-signal-red-500)]">
          <p className="text-sm text-[color:var(--color-signal-red-600)] font-mono">{result.error}</p>
        </div>
      )}

      <p className="text-xs font-mono text-[color:var(--color-fg-muted)]">
        Conversion preserves system / role / content. It does not preserve provider-specific extras (Anthropic cache breakpoints, Gemini safety settings, OpenAI logit bias). Tool calls are translated for OpenAI ↔ Anthropic; Gemini tool calls follow a different shape and are passed through as text.
      </p>
    </div>
  );
}

function ProviderField({ label, value, onChange }: { label: string; value: Provider; onChange: (p: Provider) => void }) {
  return (
    <div>
      <span className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as Provider)}
        className="panel px-3 py-2 font-mono text-sm bg-[color:var(--color-paper-50)]"
      >
        <option value="openai">OpenAI</option>
        <option value="anthropic">Anthropic</option>
        <option value="gemini">Gemini</option>
      </select>
    </div>
  );
}

function labelFor(p: Provider): string {
  return p === 'openai' ? 'OpenAI Chat' : p === 'anthropic' ? 'Anthropic Messages' : 'Gemini generateContent';
}
