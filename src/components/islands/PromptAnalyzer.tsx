import { useMemo, useState } from 'react';
import { encodingForModel } from 'js-tiktoken';

interface Finding {
  level: 'info' | 'warn' | 'bad';
  label: string;
  detail: string;
}

const SAMPLE = `You are a helpful AI assistant. You will help users with their queries to the best of your ability. Always be respectful and provide accurate information. If you don't know the answer, say so. Be concise but thorough.

When the user asks a question, you should:
1. Read the question carefully
2. Think about what they're really asking
3. Provide a clear, structured response

Remember: do not make up information. Only respond with what you know to be true.`;

function analyse(prompt: string): { tokens: number; findings: Finding[] } {
  const findings: Finding[] = [];
  const lower = prompt.toLowerCase();
  const words = prompt.split(/\s+/).filter(Boolean).length;
  let tokens = 0;
  try {
    tokens = encodingForModel('gpt-4o').encode(prompt).length;
  } catch {
    tokens = Math.ceil(words * 1.3);
  }

  // Length signals
  if (tokens > 4000) findings.push({ level: 'warn', label: 'Long system prompt', detail: `${tokens.toLocaleString()} tokens. Consider whether every section is earning its keep — system prompts dominate context cost on chat-completion APIs.` });
  if (tokens < 30) findings.push({ level: 'info', label: 'Very short prompt', detail: 'Short prompts can be effective, but you\'re relying on the model\'s default behaviour for tone, format, and edge cases.' });

  // Common anti-patterns
  if (/\bhelpful\b.*\bassistant\b/i.test(prompt) && lower.includes('your task')) {
    findings.push({ level: 'info', label: '"Helpful AI assistant" boilerplate', detail: 'Generic AI-assistant framing (often boilerplate from prompt-engineering tutorials). Replace with a concrete persona that matches your task.' });
  } else if (/\bhelpful\b.*\bassistant\b/i.test(prompt)) {
    findings.push({ level: 'info', label: '"Helpful AI assistant" framing', detail: 'Consider a more specific persona. "You are a senior data engineer answering production questions" beats "you are a helpful assistant" for any technical task.' });
  }

  if (/\bdo not\b|\bdon't\b|\bnever\b/i.test(prompt) && !(/\bif\b/i.test(prompt))) {
    findings.push({ level: 'info', label: 'Negative instructions without exceptions', detail: 'Models follow positive instructions better than negative. "Always X" usually outperforms "Never Y". When you do say "don\'t", pair with "if Z, do W instead".' });
  }

  if (/\b(make sure|always|definitely|guaranteed|must)\b.*\b(accurate|correct|factual|truthful)\b/i.test(prompt)) {
    findings.push({ level: 'warn', label: 'Hedge against hallucination only with prose', detail: 'Telling the model to "be accurate" doesn\'t prevent hallucination. Pair with retrieval, citations, or schema-constrained output.' });
  }

  if (/\bstep by step\b|\bthink step\b/i.test(prompt)) {
    findings.push({ level: 'info', label: '"Step by step" reasoning prompt', detail: 'Recent models (GPT-4o, Claude 3.7+, Gemini 2) do extended reasoning natively when the task warrants. Explicit "think step by step" still helps for older or smaller models.' });
  }

  if (!/\bexample\b|\bfor instance\b|\b---\n/.test(lower)) {
    if (tokens > 200) {
      findings.push({ level: 'info', label: 'No few-shot examples', detail: 'Prompts longer than ~200 tokens often benefit from a worked example. Show the model the exact output format you want.' });
    }
  }

  // Structure signals
  const hasSections = /<\w+>[\s\S]*<\/\w+>/.test(prompt) || /^#+\s/m.test(prompt);
  if (!hasSections && tokens > 300) {
    findings.push({ level: 'info', label: 'Unstructured', detail: 'Long prompts benefit from explicit section markers (XML tags for Claude, markdown headings for GPT). Helps the model parse your intent.' });
  }

  // Output format
  if (lower.includes('json') && !/```|\bschema\b|\bvalid\b/i.test(prompt)) {
    findings.push({ level: 'warn', label: 'JSON requested without schema', detail: 'Asking for JSON without a schema or example often produces inconsistent shapes. Use structured outputs (OpenAI strict mode, Anthropic tool calling) or include a sample.' });
  }

  // Reading-grade rough heuristic
  const sentences = prompt.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  if (sentences.length > 0) {
    const avgWordsPerSentence = words / sentences.length;
    if (avgWordsPerSentence > 35) {
      findings.push({ level: 'info', label: 'Long sentences', detail: `Avg ${avgWordsPerSentence.toFixed(0)} words/sentence. Shorter sentences are easier for the model (and humans) to parse.` });
    }
  }

  return { tokens, findings };
}

export default function PromptAnalyzer() {
  const [prompt, setPrompt] = useState(SAMPLE);
  const result = useMemo(() => analyse(prompt), [prompt]);

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="pa-input" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">
          System prompt or full instruction block
        </label>
        <textarea
          id="pa-input"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          spellCheck={false}
          className="w-full h-96 panel p-3 font-mono text-xs leading-relaxed resize-y"
        />
      </div>

      <div className="grid gap-3 grid-cols-2 md:grid-cols-3">
        <Stat label="Tokens (gpt-4o)" value={result.tokens.toLocaleString()} highlight />
        <Stat label="Findings" value={result.findings.length.toString()} bad={result.findings.some((f) => f.level === 'bad')} />
        <Stat label="Warnings" value={result.findings.filter((f) => f.level === 'warn').length.toString()} />
      </div>

      <div className="space-y-2">
        {result.findings.length === 0 ? (
          <div className="panel p-4 text-sm text-[color:var(--color-fg-muted)]">No findings. Prompt looks structurally clean — quality still depends on the task.</div>
        ) : (
          result.findings.map((f, i) => (
            <div
              key={i}
              className="panel p-3"
              style={{
                borderLeftWidth: '3px',
                borderLeftColor:
                  f.level === 'bad' ? 'var(--color-signal-red-500)' : f.level === 'warn' ? 'var(--color-signal-red-400)' : 'var(--color-accent-cyan-400)',
              }}
            >
              <div className="flex items-baseline gap-2">
                <span
                  className="text-xs uppercase font-mono tracking-wide"
                  style={{
                    color:
                      f.level === 'bad' ? 'var(--color-signal-red-600)' : f.level === 'warn' ? 'var(--color-signal-red-500)' : 'var(--color-accent-cyan-500)',
                  }}
                >
                  {f.level}
                </span>
                <span className="font-medium text-[color:var(--color-ink-900)]">{f.label}</span>
              </div>
              <p className="mt-1 text-sm text-[color:var(--color-fg-muted)] leading-relaxed">{f.detail}</p>
            </div>
          ))
        )}
      </div>

      <p className="text-xs font-mono text-[color:var(--color-fg-dim)]">
        Heuristics, not rules. Some signals (long sentences, "helpful assistant") can be intentional. Use as a checklist while writing, not a pass/fail gate.
      </p>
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
