import { useMemo, useState } from 'react';

interface ToolEntry {
  slug: string;
  name: string;
  oneLiner: string;
  category: string;
  tags?: string[];
}

interface CategoryEntry {
  slug: string;
  name: string;
}

interface Props {
  tools: ToolEntry[];
  categories: CategoryEntry[];
}

const ALL = '__all';

export default function ToolGrid({ tools, categories }: Props) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState<string>(ALL);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tools.filter((t) => {
      if (active !== ALL && t.category !== active) return false;
      if (!q) return true;
      if (t.name.toLowerCase().includes(q)) return true;
      if (t.oneLiner.toLowerCase().includes(q)) return true;
      if (t.slug.includes(q)) return true;
      if (t.tags && t.tags.some((tag) => tag.includes(q))) return true;
      return false;
    });
  }, [tools, active, query]);

  const counts: Record<string, number> = useMemo(() => {
    const c: Record<string, number> = { [ALL]: tools.length };
    for (const t of tools) c[t.category] = (c[t.category] ?? 0) + 1;
    return c;
  }, [tools]);

  return (
    <div className="space-y-5">
      <div className="relative">
        <input
          type="search"
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search tools by name, tag, or what they do…"
          className="w-full bg-[color:var(--color-paper-50)] border border-[color:var(--color-border)] rounded-md px-4 py-3 text-base font-sans focus:outline-none focus:border-[color:var(--color-accent-cyan-400)] transition-colors"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-[color:var(--color-fg-muted)] hover:text-[color:var(--color-fg)]"
          >
            clear
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setActive(ALL)}
          className="chip"
          data-active={active === ALL}
        >
          All <span className="opacity-60">{counts[ALL]}</span>
        </button>
        {categories.map((c) => {
          const count = counts[c.slug] ?? 0;
          if (count === 0) return null;
          return (
            <button
              key={c.slug}
              type="button"
              onClick={() => setActive(c.slug)}
              className="chip"
              data-active={active === c.slug}
            >
              {c.name} <span className="opacity-60">{count}</span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="border border-[color:var(--color-border)] rounded-md p-8 text-center text-sm text-[color:var(--color-fg-muted)]">
          No tools match "{query}". Try a different term or clear the filter.
        </div>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((t) => {
            const cat = categories.find((c) => c.slug === t.category);
            return (
              <li key={t.slug}>
                <a href={`/tools/${t.slug}/`} className="card-link h-full">
                  <div className="flex items-start justify-between gap-3 mb-1.5">
                    <span className="display text-base text-[color:var(--color-ink-900)] leading-snug">{t.name}</span>
                    {cat && (
                      <span className="text-[0.65rem] uppercase tracking-[0.12em] font-mono text-[color:var(--color-fg-dim)] whitespace-nowrap pt-0.5">
                        {cat.name}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[color:var(--color-fg-muted)] leading-relaxed">{t.oneLiner}</p>
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
