import { useMemo, useState } from 'react';
import { encodingForModel, type TiktokenModel } from 'js-tiktoken';

interface CostModel {
  id: string;
  label: string;
  provider: string;
  inputPrice: number;  // per million
  outputPrice: number; // per million
  tokenizer: TiktokenModel;
  approximate: boolean;
}

const MODELS: CostModel[] = [
  { id: 'gpt-4o', label: 'GPT-4o', provider: 'OpenAI', inputPrice: 2.5, outputPrice: 10, tokenizer: 'gpt-4o', approximate: false },
  { id: 'gpt-4o-mini', label: 'GPT-4o mini', provider: 'OpenAI', inputPrice: 0.15, outputPrice: 0.6, tokenizer: 'gpt-4o-mini', approximate: false },
  { id: 'gpt-4-turbo', label: 'GPT-4 Turbo', provider: 'OpenAI', inputPrice: 10, outputPrice: 30, tokenizer: 'gpt-4-turbo', approximate: false },
  { id: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo', provider: 'OpenAI', inputPrice: 0.5, outputPrice: 1.5, tokenizer: 'gpt-3.5-turbo', approximate: false },
  { id: 'claude-3-7-sonnet', label: 'Claude 3.7 Sonnet', provider: 'Anthropic', inputPrice: 3, outputPrice: 15, tokenizer: 'gpt-4o', approximate: true },
  { id: 'claude-3-7-opus', label: 'Claude 3.7 Opus', provider: 'Anthropic', inputPrice: 15, outputPrice: 75, tokenizer: 'gpt-4o', approximate: true },
  { id: 'claude-3-5-haiku', label: 'Claude 3.5 Haiku', provider: 'Anthropic', inputPrice: 0.8, outputPrice: 4, tokenizer: 'gpt-4o', approximate: true },
  { id: 'gemini-2-0-pro', label: 'Gemini 2.0 Pro', provider: 'Google', inputPrice: 1.25, outputPrice: 5, tokenizer: 'gpt-4o', approximate: true },
  { id: 'gemini-2-0-flash', label: 'Gemini 2.0 Flash', provider: 'Google', inputPrice: 0.1, outputPrice: 0.4, tokenizer: 'gpt-4o', approximate: true },
  { id: 'mistral-large-2', label: 'Mistral Large 2', provider: 'Mistral', inputPrice: 2, outputPrice: 6, tokenizer: 'gpt-4o', approximate: true },
  { id: 'deepseek-v3', label: 'DeepSeek V3', provider: 'DeepSeek', inputPrice: 0.27, outputPrice: 1.1, tokenizer: 'gpt-4o', approximate: true },
];

type InputMode = 'text' | 'tokens';

export default function CostSingle() {
  const [modelId, setModelId] = useState('gpt-4o');
  const [mode, setMode] = useState<InputMode>('text');
  const [text, setText] = useState('');
  const [manualInputTokens, setManualInputTokens] = useState(2000);
  const [outputTokens, setOutputTokens] = useState(500);

  const model = MODELS.find((m) => m.id === modelId)!;

  const inputTokens = useMemo(() => {
    if (mode === 'tokens') return Math.max(0, manualInputTokens);
    if (!text) return 0;
    try {
      return encodingForModel(model.tokenizer).encode(text).length;
    } catch {
      return 0;
    }
  }, [mode, text, manualInputTokens, model.tokenizer]);

  const inputCost = (inputTokens / 1_000_000) * model.inputPrice;
  const outputCost = (Math.max(0, outputTokens) / 1_000_000) * model.outputPrice;
  const total = inputCost + outputCost;

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="cs-model" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">
          Model
        </label>
        <select
          id="cs-model"
          value={modelId}
          onChange={(e) => setModelId(e.target.value)}
          className="panel w-full px-3 py-2 font-mono text-sm bg-[color:var(--color-paper-50)]"
        >
          {MODELS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label} — ${m.inputPrice}/M in · ${m.outputPrice}/M out
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode('text')}
          className={
            'px-3 py-1.5 rounded-sm text-sm font-mono transition-colors ' +
            (mode === 'text'
              ? 'bg-[color:var(--color-ink-700)] text-[color:var(--color-paper-50)]'
              : 'panel hover:border-[color:var(--color-accent-cyan-400)]')
          }
        >
          Paste input text
        </button>
        <button
          type="button"
          onClick={() => setMode('tokens')}
          className={
            'px-3 py-1.5 rounded-sm text-sm font-mono transition-colors ' +
            (mode === 'tokens'
              ? 'bg-[color:var(--color-ink-700)] text-[color:var(--color-paper-50)]'
              : 'panel hover:border-[color:var(--color-accent-cyan-400)]')
          }
        >
          Enter token count
        </button>
      </div>

      {mode === 'text' ? (
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste your prompt + context here…"
          spellCheck={false}
          className="w-full h-96 panel p-3 font-mono text-sm leading-relaxed resize-y"
        />
      ) : (
        <div>
          <label htmlFor="cs-input-tok" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">
            Input tokens
          </label>
          <input
            id="cs-input-tok"
            type="number"
            min={0}
            step={100}
            value={manualInputTokens}
            onChange={(e) => setManualInputTokens(Math.max(0, Number(e.target.value) || 0))}
            className="panel w-full px-3 py-2 font-mono text-sm bg-[color:var(--color-paper-50)]"
          />
        </div>
      )}

      <div>
        <label htmlFor="cs-output-tok" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">
          Expected output tokens
        </label>
        <input
          id="cs-output-tok"
          type="number"
          min={0}
          step={50}
          value={outputTokens}
          onChange={(e) => setOutputTokens(Math.max(0, Number(e.target.value) || 0))}
          className="panel w-full px-3 py-2 font-mono text-sm bg-[color:var(--color-paper-50)]"
        />
      </div>

      <div className="grid gap-3 grid-cols-2 md:grid-cols-3">
        <Stat label="Input cost" value={fmtUsd(inputCost)} sub={`${inputTokens.toLocaleString()} tok × $${model.inputPrice}/M`} />
        <Stat label="Output cost" value={fmtUsd(outputCost)} sub={`${outputTokens.toLocaleString()} tok × $${model.outputPrice}/M`} />
        <Stat label="Total per call" value={fmtUsd(total)} highlight />
      </div>

      {model.approximate && (
        <p className="text-xs font-mono text-[color:var(--color-fg-muted)]">
          Note: input token count for {model.label} is approximated using OpenAI's tokenizer (~10% accurate for English). Output cost only depends on the number you enter, not the tokenizer.
        </p>
      )}
    </div>
  );
}

function Stat({ label, value, sub, highlight = false }: { label: string; value: string; sub?: string; highlight?: boolean }) {
  return (
    <div className="panel p-3">
      <div className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">{label}</div>
      <div className={'mt-1 font-mono ' + (highlight ? 'text-2xl text-[color:var(--color-ink-900)]' : 'text-lg text-[color:var(--color-fg)]')}>
        {value}
      </div>
      {sub && <div className="mt-1 text-xs font-mono text-[color:var(--color-fg-dim)]">{sub}</div>}
    </div>
  );
}

function fmtUsd(n: number): string {
  if (n === 0) return '$0';
  if (n < 0.001) return '$' + n.toFixed(6);
  if (n < 1) return '$' + n.toFixed(4);
  return '$' + n.toFixed(2);
}
