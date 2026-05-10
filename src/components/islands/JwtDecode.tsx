import { useMemo, useState } from 'react';

const SAMPLE = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkphbmUgRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE5MzU3NTc4MDB9.QGVdW9-Bvtz_ZbNoxAnMrlnFkLA4vKl_jyfPbGyL5UM';

function b64urlDecode(s: string): string {
  const norm = s.replace(/-/g, '+').replace(/_/g, '/');
  const pad = norm + '='.repeat((4 - (norm.length % 4)) % 4);
  const bin = atob(pad);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
}

export default function JwtDecode() {
  const [token, setToken] = useState(SAMPLE);

  const result = useMemo(() => {
    const trimmed = token.trim();
    if (!trimmed) return null;
    const parts = trimmed.split('.');
    if (parts.length < 2) return { error: 'Not a JWT — expected at least header.payload.' };
    try {
      const headerStr = b64urlDecode(parts[0]);
      const payloadStr = b64urlDecode(parts[1]);
      const header = JSON.parse(headerStr);
      const payload = JSON.parse(payloadStr);
      const exp = typeof payload.exp === 'number' ? payload.exp : null;
      const iat = typeof payload.iat === 'number' ? payload.iat : null;
      const nbf = typeof payload.nbf === 'number' ? payload.nbf : null;
      const now = Math.floor(Date.now() / 1000);
      const expired = exp !== null && now >= exp;
      const notYetValid = nbf !== null && now < nbf;
      const sigPresent = parts.length >= 3 && parts[2].length > 0;
      return { header, payload, exp, iat, nbf, expired, notYetValid, sigPresent, error: '' };
    } catch (e) {
      return { error: 'Failed to decode: ' + (e as Error).message };
    }
  }, [token]);

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="jw-in" className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] block mb-1.5">JWT</label>
        <textarea id="jw-in" value={token} onChange={(e) => setToken(e.target.value)} spellCheck={false} className="w-full h-32 panel p-3 font-mono text-xs leading-relaxed resize-y break-all" />
      </div>

      {result && 'error' in result && result.error && (
        <div role="alert" className="panel p-3 border-[color:var(--color-signal-red-500)]">
          <p className="text-sm text-[color:var(--color-signal-red-600)] font-mono">{result.error}</p>
        </div>
      )}

      {result && !('error' in result && result.error) && (result as any).payload && (
        <>
          <div className="grid gap-3 md:grid-cols-3">
            <Stat label="Algorithm" value={(result as any).header?.alg ?? '—'} />
            <Stat label="Type" value={(result as any).header?.typ ?? '—'} />
            <Stat label="Status" value={(result as any).expired ? 'Expired' : (result as any).notYetValid ? 'Not yet valid' : 'OK'} bad={(result as any).expired || (result as any).notYetValid} />
          </div>

          <div className="grid gap-3 lg:grid-cols-2">
            <div>
              <div className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] mb-1.5">Header</div>
              <pre className="panel p-3 font-mono text-xs leading-relaxed overflow-x-auto"><code>{JSON.stringify((result as any).header, null, 2)}</code></pre>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)] mb-1.5">Payload</div>
              <pre className="panel p-3 font-mono text-xs leading-relaxed overflow-x-auto"><code>{JSON.stringify((result as any).payload, null, 2)}</code></pre>
            </div>
          </div>

          <div className="panel p-3 space-y-1 text-xs font-mono">
            {(result as any).iat !== null && <div>Issued: <span className="text-[color:var(--color-ink-900)]">{new Date((result as any).iat * 1000).toISOString()}</span></div>}
            {(result as any).nbf !== null && <div>Not before: <span className="text-[color:var(--color-ink-900)]">{new Date((result as any).nbf * 1000).toISOString()}</span></div>}
            {(result as any).exp !== null && <div>Expires: <span className={(result as any).expired ? 'text-[color:var(--color-signal-red-600)]' : 'text-[color:var(--color-ink-900)]'}>{new Date((result as any).exp * 1000).toISOString()}</span></div>}
            <div className="text-[color:var(--color-fg-muted)]">Signature {(result as any).sigPresent ? 'present (not verified)' : 'missing'}</div>
          </div>
        </>
      )}

      <p className="text-xs font-mono text-[color:var(--color-fg-muted)]">
        This tool decodes only — it does NOT verify the signature. JWT contents are public; never put secrets in the payload. Verification requires the signing key and is the server\'s job.
      </p>
    </div>
  );
}

function Stat({ label, value, bad = false }: { label: string; value: string; bad?: boolean }) {
  return (
    <div className="panel p-3">
      <div className="text-xs uppercase tracking-wide font-mono text-[color:var(--color-fg-muted)]">{label}</div>
      <div className={'mt-1 font-mono text-lg ' + (bad ? 'text-[color:var(--color-signal-red-600)]' : 'text-[color:var(--color-ink-900)]')}>{value}</div>
    </div>
  );
}
