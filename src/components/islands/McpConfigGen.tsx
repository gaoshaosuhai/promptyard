import { useMemo, useState } from 'react';

interface EnvPair {
  id: string;
  key: string;
  value: string;
}

type Target = 'claude_desktop' | 'project_local';

let nextId = 100;
const newId = () => 'env-' + nextId++;

export default function McpConfigGen() {
  const [serverName, setServerName] = useState('filesystem');
  const [command, setCommand] = useState('npx');
  const [argsStr, setArgsStr] = useState('-y\n@modelcontextprotocol/server-filesystem\n/Users/me/Documents');
  const [env, setEnv] = useState<EnvPair[]>([{ id: 'a', key: 'NODE_ENV', value: 'production' }]);
  const [target, setTarget] = useState<Target>('claude_desktop');

  const result = useMemo(() => {
    const trimmedName = serverName.trim() || 'unnamed_server';
    const args = argsStr.split('\n').map((a) => a.trim()).filter(Boolean);
    const envObj: Record<string, string> = {};
    for (const e of env) {
      if (e.key.trim()) envObj[e.key.trim()] = e.value;
    }

    const serverEntry: Record<string, unknown> = {
      command,
      args,
    };
    if (Object.keys(envObj).length > 0) serverEntry.env = envObj;

    if (target === 'claude_desktop') {
      return {
        path: '~/Library/Application Support/Claude/claude_desktop_config.json',
        json: JSON.stringify({ mcpServers: { [trimmedName]: serverEntry } }, null, 2),
      };
    }
    return {
      path: '<project-root>/.mcp.json',
      json: JSON.stringify({ mcpServers: { [trimmedName]: serverEntry } }, null, 2),
    };
  }, [serverName, command, argsStr, env, target]);

  const updateEnv = (id: string, patch: Partial<EnvPair>) =>
    setEnv((s) => s.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  const removeEnv = (id: string) => setEnv((s) => s.filter((e) => e.id !== id));
  const addEnv = () => setEnv((s) => [...s, { id: newId(), key: '', value: '' }]);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-3">
        <div>
          <label htmlFor="mcp-name" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">Server name</label>
          <input
            id="mcp-name"
            type="text"
            value={serverName}
            onChange={(e) => setServerName(e.target.value)}
            placeholder="e.g., filesystem, github, postgres"
            className="panel w-full px-3 py-2 font-mono text-sm bg-[color:var(--color-paper-50)]"
          />
        </div>
        <div>
          <label htmlFor="mcp-cmd" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">Command</label>
          <input
            id="mcp-cmd"
            type="text"
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            placeholder="npx, uvx, node, /usr/local/bin/my-server"
            className="panel w-full px-3 py-2 font-mono text-sm bg-[color:var(--color-paper-50)]"
          />
        </div>
        <div>
          <span className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">Target file</span>
          <select
            value={target}
            onChange={(e) => setTarget(e.target.value as Target)}
            className="panel w-full px-3 py-2 font-mono text-sm bg-[color:var(--color-paper-50)]"
          >
            <option value="claude_desktop">Claude Desktop (global config)</option>
            <option value="project_local">Project-local .mcp.json</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="mcp-args" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">
          Args (one per line)
        </label>
        <textarea
          id="mcp-args"
          value={argsStr}
          onChange={(e) => setArgsStr(e.target.value)}
          spellCheck={false}
          rows={4}
          className="w-full panel p-3 font-mono text-sm leading-relaxed resize-y"
        />
      </div>

      <div>
        <span className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-2">Environment variables</span>
        <ul className="space-y-2">
          {env.map((e) => (
            <li key={e.id} className="flex gap-2">
              <input
                type="text"
                value={e.key}
                onChange={(ev) => updateEnv(e.id, { key: ev.target.value })}
                placeholder="KEY"
                className="panel px-2 py-1.5 font-mono text-sm bg-[color:var(--color-paper-50)] w-48"
              />
              <input
                type="text"
                value={e.value}
                onChange={(ev) => updateEnv(e.id, { value: ev.target.value })}
                placeholder="value"
                className="panel px-2 py-1.5 font-mono text-sm bg-[color:var(--color-paper-50)] flex-grow"
              />
              <button type="button" onClick={() => removeEnv(e.id)} className="text-xs font-mono text-[color:var(--color-signal-red-600)] px-2">
                remove
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={addEnv}
          className="mt-2 panel w-full p-2 text-sm font-mono text-[color:var(--color-fg-muted)] hover:border-[color:var(--color-accent-cyan-400)]"
        >
          + Add env var
        </button>
      </div>

      <div>
        <div className="flex items-baseline justify-between mb-1.5">
          <span className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">
            Paste into <code>{result.path}</code>
          </span>
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(result.json)}
            className="text-xs font-mono text-[color:var(--color-accent-cyan-500)] hover:text-[color:var(--color-accent-cyan-600)]"
          >
            Copy
          </button>
        </div>
        <pre className="panel p-3 font-mono text-xs leading-relaxed overflow-x-auto whitespace-pre-wrap"><code>{result.json}</code></pre>
      </div>

      <p className="text-xs font-mono text-[color:var(--color-fg-muted)]">
        After saving the config, fully quit and restart Claude Desktop (or reload the project) to pick up the new server. If the server fails to start, run the command directly in a terminal first to see error output.
      </p>
    </div>
  );
}
