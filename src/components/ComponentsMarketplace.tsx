'use client';

import { ArrowUpRight, Check, Copy, Play, Search, Star, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIES, type CategorySlug } from '@/lib/catalog';
import { GENERATED_COMPONENT_SUMMARIES, type ComponentSummary } from '@/generated/registry-index';
import { flavorFrom } from '@/lib/utils';
import { usePrefs } from './PreferencesProvider';
import { RegistryPreview } from './RegistryPreview';
import { useFavoriteComponents } from './useFavorites';

type FilterTab = 'all' | 'favorites' | CategorySlug;
type DepFilter = 'all' | 'zero' | 'motion' | 'ogl' | 'lucide-react';
type SortKey = 'category' | 'az' | 'za';

function posterGradient(defaults: Record<string, string | number | boolean>): string {
  const hexes = Object.values(defaults).filter(
    (v): v is string => typeof v === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(v)
  );
  const c1 = hexes[0] || '#5227ff';
  const c2 = hexes[1] || '#7c3aed';
  const c3 = hexes[2] || '#151517';
  return `radial-gradient(65% 60% at 24% 28%, ${c1}bb 0%, transparent 72%), radial-gradient(60% 60% at 78% 72%, ${c2}99 0%, transparent 74%), linear-gradient(135deg, #0b0b0c 0%, ${c3}55 100%)`;
}

function CardPreview({
  item,
  activeWebgl,
  onActivateWebgl,
}: {
  item: ComponentSummary;
  activeWebgl: boolean;
  onActivateWebgl: (name: string | null) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const isOgl = item.dependencies.includes('ogl');
  const isFill = item.stageHint === 'fill';

  useEffect(() => {
    if (isOgl) return;
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      const raf = window.requestAnimationFrame(() => setInView(true));
      return () => window.cancelAnimationFrame(raf);
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          obs.disconnect();
        }
      },
      { rootMargin: '120px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [isOgl]);

  if (isOgl) {
    return (
      <div
        ref={containerRef}
        onMouseEnter={() => onActivateWebgl(item.name)}
        onMouseLeave={() => onActivateWebgl(null)}
        className="relative flex h-44 w-full items-center justify-center overflow-hidden rounded-[16px] border border-[var(--inset-border)]"
        style={{ background: posterGradient(item.defaults) }}
      >
        {activeWebgl ? (
          <div className="pointer-events-none absolute inset-0">
            <RegistryPreview name={item.name} props={item.defaults} />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onActivateWebgl(item.name)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] bg-[#0b0b0c]/80 px-3 py-1.5 text-[11.5px] font-medium text-[#fafafa] ring-1 ring-white/15 backdrop-blur-md transition hover:bg-[#0b0b0c]"
          >
            <Play className="h-3 w-3 fill-[#fafafa]" />
            Hover for WebGL
          </button>
        )}
        <span className="pointer-events-none absolute bottom-2.5 right-2.5 rounded-[6px] bg-[#0b0b0c]/75 px-2 py-0.5 font-mono text-[10px] text-[#a4a4ab] backdrop-blur">
          WebGL
        </span>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative flex h-44 w-full items-center justify-center overflow-hidden rounded-[16px] border border-[var(--inset-border)] bg-[#0b0b0c] ${
        isFill ? 'p-0' : 'p-4'
      }`}
    >
      {inView ? (
        <div
          className={
            isFill
              ? 'pointer-events-none h-full w-full'
              : 'flex max-h-full w-full scale-[0.76] items-center justify-center'
          }
        >
          <RegistryPreview name={item.name} props={item.defaults} />
        </div>
      ) : (
        <div className="h-9 w-28 animate-pulse rounded-[8px] bg-white/[0.05]" />
      )}
    </div>
  );
}

export function ComponentsMarketplace() {
  const { lang, style, pm, setLang, setStyle } = usePrefs();
  const { favorites, toggle, has } = useFavoriteComponents();
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<FilterTab>('all');
  const [depFilter, setDepFilter] = useState<DepFilter>('all');
  const [sort, setSort] = useState<SortKey>('category');
  const [activeWebgl, setActiveWebgl] = useState<string | null>(null);
  const [copiedName, setCopiedName] = useState<string | null>(null);

  const flavor = flavorFrom(lang, style);
  const cliPrefix = pm === 'pnpm' ? 'pnpm dlx' : pm === 'yarn' ? 'yarn dlx' : pm === 'bun' ? 'bunx --bun' : 'npx';

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: GENERATED_COMPONENT_SUMMARIES.length, favorites: favorites.length };
    for (const cat of CATEGORIES) {
      map[cat.slug] = GENERATED_COMPONENT_SUMMARIES.filter((i) => i.category === cat.slug).length;
    }
    return map;
  }, [favorites.length]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = GENERATED_COMPONENT_SUMMARIES.filter((item) => {
      if (tab === 'favorites' && !favorites.includes(item.name)) return false;
      if (tab !== 'all' && tab !== 'favorites' && item.category !== tab) return false;
      if (depFilter === 'zero' && item.dependencies.length > 0) return false;
      if (depFilter !== 'all' && depFilter !== 'zero' && !item.dependencies.includes(depFilter)) return false;
      if (!q) return true;
      return `${item.name} ${item.title} ${item.category} ${item.description} ${item.dependencies.join(' ')}`
        .toLowerCase()
        .includes(q);
    });

    if (sort === 'az') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'za') return [...list].sort((a, b) => b.name.localeCompare(a.name));
    return list;
  }, [query, tab, depFilter, sort, favorites]);

  const copyInstall = async (name: string) => {
    const cmd = `${cliPrefix} shadcn@latest add @pixel-kit/${name}-${flavor}`;
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedName(name);
      window.setTimeout(() => setCopiedName((cur) => (cur === name ? null : cur)), 1500);
    } catch {
      setCopiedName(null);
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-7 px-5 pb-24 pt-24 lg:px-7">
      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-[var(--inset-divider)] pb-7">
        <div className="max-w-2xl space-y-2.5">
          <h1 className="font-[var(--font-sans)] text-[clamp(34px,3.6vw,46px)] font-medium leading-[1.06] tracking-[-0.042em] text-[var(--text-primary)]">
            Components
          </h1>
          <p className="text-[15.5px] leading-relaxed text-[var(--text-muted)]">
            {GENERATED_COMPONENT_SUMMARIES.length} free, MIT open-source animated React components ({GENERATED_COMPONENT_SUMMARIES.length * 4} installable variants). Live previews, customizable props, and instant CLI install.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-[10px] bg-[var(--bg-card)] p-0.5 ring-1 ring-[var(--inset-border)] text-[12px]">
            {(['JS', 'TS'] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setLang(item)}
                className={`cursor-pointer rounded-[8px] px-3 py-1 font-mono font-medium transition ${
                  lang === item ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="inline-flex rounded-[10px] bg-[var(--bg-card)] p-0.5 ring-1 ring-[var(--inset-border)] text-[12px]">
            {(['CSS', 'TW'] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setStyle(item)}
                className={`cursor-pointer rounded-[8px] px-3 py-1 font-mono font-medium transition ${
                  style === item ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
                }`}
              >
                {item === 'TW' ? 'Tailwind' : 'CSS'}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Toolbar */}
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[240px] flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-dimmed)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${GENERATED_COMPONENT_SUMMARIES.length} components...`}
              className="h-10 w-full rounded-[11px] bg-[var(--bg-card)] pl-10 pr-10 text-[13.5px] text-[var(--text-primary)] placeholder-[var(--text-dimmed)] ring-1 ring-[var(--inset-border)] outline-none focus:ring-[var(--border-primary)]"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <select
            aria-label="Filter by dependency"
            value={depFilter}
            onChange={(e) => setDepFilter(e.target.value as DepFilter)}
            className="h-10 cursor-pointer rounded-[11px] bg-[var(--bg-card)] px-3.5 text-[12.5px] font-medium text-[var(--text-primary)] ring-1 ring-[var(--inset-border)] outline-none"
          >
            <option value="all" className="bg-[#151517]">All dependencies</option>
            <option value="zero" className="bg-[#151517]">Zero dependencies</option>
            <option value="motion" className="bg-[#151517]">motion</option>
            <option value="ogl" className="bg-[#151517]">ogl (WebGL)</option>
            <option value="lucide-react" className="bg-[#151517]">lucide-react</option>
          </select>

          <select
            aria-label="Sort components"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="h-10 cursor-pointer rounded-[11px] bg-[var(--bg-card)] px-3.5 text-[12.5px] font-medium text-[var(--text-primary)] ring-1 ring-[var(--inset-border)] outline-none"
          >
            <option value="category" className="bg-[#151517]">Sort: Category</option>
            <option value="az" className="bg-[#151517]">Sort: A → Z</option>
            <option value="za" className="bg-[#151517]">Sort: Z → A</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTab('all')}
            className={`cursor-pointer rounded-[9px] px-3 py-1.5 text-[12.5px] font-medium transition ${
              tab === 'all'
                ? 'bg-[var(--text-primary)] text-[var(--bg-body)]'
                : 'bg-[var(--bg-card)] text-[var(--text-muted)] ring-1 ring-[var(--inset-border)] hover:text-[var(--text-primary)]'
            }`}
          >
            All <span className="ml-1 font-mono text-[10.5px] opacity-75">{counts.all}</span>
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setTab(cat.slug)}
              className={`cursor-pointer rounded-[9px] px-3 py-1.5 text-[12.5px] font-medium transition ${
                tab === cat.slug
                  ? 'bg-[var(--text-primary)] text-[var(--bg-body)]'
                  : 'bg-[var(--bg-card)] text-[var(--text-muted)] ring-1 ring-[var(--inset-border)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat.label} <span className="ml-1 font-mono text-[10.5px] opacity-75">{counts[cat.slug]}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => setTab('favorites')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[9px] px-3 py-1.5 text-[12.5px] font-medium transition ${
              tab === 'favorites'
                ? 'bg-[var(--text-primary)] text-[var(--bg-body)]'
                : 'bg-[var(--bg-card)] text-[var(--text-muted)] ring-1 ring-[var(--inset-border)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Star className={`h-3 w-3 ${tab === 'favorites' ? 'fill-current' : ''}`} />
            Saved <span className="font-mono text-[10.5px] opacity-75">{counts.favorites}</span>
          </button>
          <span className="ml-auto font-mono text-[11.5px] text-[var(--text-dimmed)]">
            Showing {filtered.length} of {counts.all}
          </span>
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rb-card p-14 text-center">
          <p className="text-[15px] font-medium text-[var(--text-primary)]">No components match your filters.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setTab('all');
              setDepFilter('all');
            }}
            className="rb-btn-ghost mt-4 h-9 px-4 text-[12.5px]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const fav = has(item.name);
            const copied = copiedName === item.name;
            const href = `/docs/${item.category}/${item.slug}`;
            return (
              <article key={item.name} className="rb-card flex flex-col justify-between gap-3.5 p-2.5">
                <div className="space-y-3">
                  <CardPreview
                    item={item}
                    activeWebgl={activeWebgl === item.name}
                    onActivateWebgl={setActiveWebgl}
                  />
                  <div className="space-y-1.5 px-2">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={href}
                        className="text-[15px] font-medium tracking-[-0.015em] text-[var(--text-primary)] transition hover:opacity-80"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        aria-label={fav ? `Remove ${item.name} from saved` : `Save ${item.name}`}
                        onClick={() => toggle(item.name)}
                        className={`flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[8px] transition ${
                          fav
                            ? 'bg-[var(--bg-elevated)] text-[#fafafa]'
                            : 'text-[var(--text-dimmed)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <Star className={`h-3.5 w-3.5 ${fav ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                    <p className="line-clamp-2 text-[12.5px] leading-relaxed text-[var(--text-muted)]">
                      {item.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="rounded-[6px] bg-[var(--code-chip)] px-2 py-0.5 text-[10.5px] capitalize text-[var(--text-muted)]">
                        {item.category.replace('-', ' ')}
                      </span>
                      {item.dependencies.length === 0 ? (
                        <span className="rounded-[6px] bg-[var(--code-chip)] px-2 py-0.5 font-mono text-[10.5px] text-[#4ade80]">
                          0 deps
                        </span>
                      ) : (
                        item.dependencies.map((d) => (
                          <span key={d} className="rounded-[6px] bg-[var(--code-chip)] px-2 py-0.5 font-mono text-[10.5px] text-[var(--text-muted)]">
                            {d}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 border-t border-[var(--inset-divider)] px-2 pb-1 pt-2.5">
                  <Link href={href} className="rb-btn-primary h-9 flex-1 text-[12.5px]">
                    Open <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => void copyInstall(item.name)}
                    title={`Copy ${flavor} CLI install command`}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] bg-[var(--bg-body)] px-3 font-mono text-[11px] font-medium text-[var(--text-primary)] ring-1 ring-[var(--inset-border)] transition hover:bg-[var(--bg-elevated)]"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-[#4ade80]" /> : <Copy className="h-3.5 w-3.5 text-[var(--text-muted)]" />}
                    {copied ? 'Copied' : 'CLI'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
