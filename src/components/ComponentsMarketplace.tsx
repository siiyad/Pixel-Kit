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
  const c2 = hexes[1] || '#8b5cf6';
  const c3 = hexes[2] || '#0f0a24';
  return `radial-gradient(65% 60% at 24% 28%, ${c1}cc 0%, transparent 72%), radial-gradient(60% 60% at 78% 72%, ${c2}aa 0%, transparent 74%), linear-gradient(135deg, #060010 0%, ${c3}55 100%)`;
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
        className="relative flex h-44 w-full items-center justify-center overflow-hidden rounded-2xl border border-white/10"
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
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-[#060010]/70 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-md transition hover:border-[#8b5cf6] hover:bg-[#060010]/90"
          >
            <Play className="h-3 w-3 fill-white" />
            Hover for WebGL
          </button>
        )}
        <span className="pointer-events-none absolute bottom-2.5 right-2.5 rounded-full border border-white/15 bg-[#060010]/70 px-2 py-0.5 font-mono text-[10px] text-[#d7d2ec] backdrop-blur">
          WebGL
        </span>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative flex h-44 w-full items-center justify-center overflow-hidden rounded-2xl border border-white/10 pk-stage-grid ${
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
        <div className="h-10 w-28 animate-pulse rounded-full bg-white/[0.06]" />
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
    <div className="mx-auto max-w-[1400px] space-y-8 px-5 pb-28 pt-28 lg:px-8">
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-white/10 pb-8">
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] text-emerald-300">
            100% Free &amp; Open Source · MIT · Zero Pro Paywall
          </div>
          <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-[-0.035em] text-white sm:text-5xl">
            Components Marketplace
          </h1>
          <p className="text-base leading-relaxed text-[#a19cb8]">
            Browse all {GENERATED_COMPONENT_SUMMARIES.length} animated React components ({GENERATED_COMPONENT_SUMMARIES.length * 4} installable variants).
            Copy source, customize live props, download ZIP bundles, or install straight into your repo via CLI.
          </p>
        </div>

        {/* Global flavor switcher */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-white/12 bg-[#0c0818] p-1 text-xs">
            {(['JS', 'TS'] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setLang(item)}
                className={`cursor-pointer rounded-full px-3 py-1 font-mono font-medium transition ${
                  lang === item ? 'bg-white text-[#060010]' : 'text-[#a19cb8] hover:text-white'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="inline-flex rounded-full border border-white/12 bg-[#0c0818] p-1 text-xs">
            {(['CSS', 'TW'] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setStyle(item)}
                className={`cursor-pointer rounded-full px-3 py-1 font-mono font-medium transition ${
                  style === item ? 'bg-[#8b5cf6] text-white' : 'text-[#a19cb8] hover:text-white'
                }`}
              >
                {item === 'TW' ? 'Tailwind' : 'CSS'}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Search + Sort + Dep Filter Toolbar */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[240px] flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a19cb8]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${GENERATED_COMPONENT_SUMMARIES.length} components, shaders, motion helpers...`}
              className="w-full rounded-full border border-white/12 bg-[#0c0818]/90 py-2.5 pl-10 pr-10 text-sm text-white placeholder-[#7c7696] outline-none transition focus:border-[#8b5cf6]"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#a19cb8] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <select
            aria-label="Filter by dependency"
            value={depFilter}
            onChange={(e) => setDepFilter(e.target.value as DepFilter)}
            className="rounded-full border border-white/12 bg-[#0c0818]/90 px-4 py-2.5 text-xs font-medium text-[#d7d2ec] outline-none focus:border-[#8b5cf6]"
          >
            <option value="all">All dependencies</option>
            <option value="zero">Zero dependencies</option>
            <option value="motion">motion</option>
            <option value="ogl">ogl (WebGL)</option>
            <option value="lucide-react">lucide-react</option>
          </select>

          <select
            aria-label="Sort components"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="rounded-full border border-white/12 bg-[#0c0818]/90 px-4 py-2.5 text-xs font-medium text-[#d7d2ec] outline-none focus:border-[#8b5cf6]"
          >
            <option value="category">Sort: Category</option>
            <option value="az">Sort: A → Z</option>
            <option value="za">Sort: Z → A</option>
          </select>
        </div>

        {/* Category Chips */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('all')}
            className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
              tab === 'all'
                ? 'border-[#8b5cf6] bg-[#8b5cf6]/25 text-white'
                : 'border-white/10 bg-[#0d0919]/70 text-[#a19cb8] hover:text-white'
            }`}
          >
            All <span className="ml-1 font-mono text-[10px] opacity-80">{counts.all}</span>
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setTab(cat.slug)}
              className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                tab === cat.slug
                  ? 'border-[#8b5cf6] bg-[#8b5cf6]/25 text-white'
                  : 'border-white/10 bg-[#0d0919]/70 text-[#a19cb8] hover:text-white'
              }`}
            >
              {cat.label} <span className="ml-1 font-mono text-[10px] opacity-80">{counts[cat.slug]}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => setTab('favorites')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
              tab === 'favorites'
                ? 'border-amber-400/70 bg-amber-500/20 text-amber-100'
                : 'border-white/10 bg-[#0d0919]/70 text-[#a19cb8] hover:text-white'
            }`}
          >
            <Star className={`h-3 w-3 ${tab === 'favorites' ? 'fill-amber-300 text-amber-300' : ''}`} />
            Saved <span className="font-mono text-[10px] opacity-80">{counts.favorites}</span>
          </button>
          <span className="ml-auto font-mono text-xs text-[#7c7696]">
            Showing {filtered.length} of {counts.all}
          </span>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="pk-glass rounded-3xl p-14 text-center">
          <p className="text-base font-medium text-white">No components match your current filters.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setTab('all');
              setDepFilter('all');
            }}
            className="pk-btn-ghost mt-4 !px-4 !py-2 !text-xs"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const fav = has(item.name);
            const copied = copiedName === item.name;
            const href = `/docs/${item.category}/${item.slug}`;
            return (
              <article
                key={item.name}
                className="pk-glass-card flex flex-col justify-between gap-4 rounded-3xl p-4"
              >
                <div className="space-y-3.5">
                  <CardPreview
                    item={item}
                    activeWebgl={activeWebgl === item.name}
                    onActivateWebgl={setActiveWebgl}
                  />
                  <div className="space-y-1.5 px-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={href}
                        className="font-[family-name:var(--font-display)] text-base font-semibold text-white transition hover:text-[#c4b5fd]"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        aria-label={fav ? `Remove ${item.name} from saved` : `Save ${item.name}`}
                        onClick={() => toggle(item.name)}
                        className={`flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border transition ${
                          fav
                            ? 'border-amber-400/50 bg-amber-500/15 text-amber-300'
                            : 'border-white/10 bg-white/[0.03] text-[#7c7696] hover:text-white'
                        }`}
                      >
                        <Star className={`h-3.5 w-3.5 ${fav ? 'fill-amber-300' : ''}`} />
                      </button>
                    </div>
                    <p className="line-clamp-2 text-xs leading-relaxed text-[#a19cb8]">{item.description}</p>
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium capitalize text-[#d7d2ec]">
                        {item.category.replace('-', ' ')}
                      </span>
                      {item.dependencies.length === 0 ? (
                        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                          0 deps
                        </span>
                      ) : (
                        item.dependencies.map((d) => (
                          <span
                            key={d}
                            className="rounded-full border border-white/10 bg-white/[0.02] px-2 py-0.5 font-mono text-[10px] text-[#a19cb8]"
                          >
                            {d}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 border-t border-white/8 px-1 pt-3">
                  <Link href={href} className="pk-btn-primary flex-1 !px-3 !py-2 !text-xs">
                    Playground <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => void copyInstall(item.name)}
                    title={`Copy ${flavor} CLI install command`}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-3 py-2 font-mono text-[11px] font-medium text-[#d7d2ec] transition hover:border-[#8b5cf6] hover:text-white"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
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
