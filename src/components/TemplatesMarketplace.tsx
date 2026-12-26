'use client';

import { ArrowRight, Check, Download, ExternalLink, FolderGit2, GitBranch, Search, Star, Terminal, X } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { TemplateSpec } from '@/lib/catalog';
import { useFavoriteWebsites } from './useFavorites';

function formatBytes(bytes?: number): string {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function SiteThumb({ tpl }: { tpl: TemplateSpec }) {
  const isLight = tpl.theme === 'light';
  const bg = isLight
    ? 'bg-gradient-to-br from-[#f6f4ef] via-[#ebe7de] to-[#e2ddd1] text-[#171614]'
    : 'bg-[#07040f] text-white';

  return (
    <div className={`relative h-52 w-full overflow-hidden border-b border-white/10 p-4 ${bg}`}>
      {!isLight && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full opacity-35 blur-3xl"
          style={{ backgroundColor: tpl.accent }}
        />
      )}
      <div
        className={`relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border p-4 ${
          isLight ? 'border-black/10 bg-white/80' : 'border-white/12 bg-[#0c0818]/80 backdrop-blur'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-400/75" />
            <span className="h-2 w-2 rounded-full bg-amber-400/75" />
            <span className="h-2 w-2 rounded-full bg-emerald-400/75" />
          </div>
          <span
            className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
              isLight ? 'bg-black/[0.06] text-[#5a564f]' : 'bg-white/[0.06] text-[#d7d2ec]'
            }`}
          >
            {tpl.category}
          </span>
        </div>

        <div className="space-y-1.5">
          <div
            className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight"
            style={{ color: isLight ? '#171614' : '#ffffff' }}
          >
            {tpl.name}
          </div>
          <div
            className={`line-clamp-1 font-mono text-[11px] ${
              isLight ? 'text-[#6e675c]' : 'text-[#a19cb8]'
            }`}
          >
            {tpl.gitPath ? `/${tpl.gitPath}` : `/${tpl.slug}`}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {(tpl.stack || []).slice(0, 3).map((s) => (
              <span
                key={s}
                className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                  isLight ? 'bg-black/[0.05] text-[#3c3832]' : 'bg-white/[0.06] text-[#cfc9e6]'
                }`}
              >
                {s}
              </span>
            ))}
          </div>
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: tpl.accent }}
            title={`Accent ${tpl.accent}`}
          />
        </div>
      </div>
    </div>
  );
}

export function TemplatesMarketplace({ templates }: { templates: TemplateSpec[] }) {
  const { favorites, toggle, has } = useFavoriteWebsites();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const t of templates) set.add(t.category);
    return Array.from(set);
  }, [templates]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return templates.filter((tpl) => {
      if (category === 'favorites' && !favorites.includes(tpl.slug)) return false;
      if (category !== 'all' && category !== 'favorites' && tpl.category !== category) return false;
      if (!q) return true;
      return `${tpl.name} ${tpl.slug} ${tpl.category} ${tpl.tagline} ${tpl.description} ${(tpl.stack || []).join(' ')} ${(tpl.componentsUsed || []).join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [templates, query, category, favorites]);

  const copyGitCmd = async (tpl: TemplateSpec) => {
    const cmd = tpl.cloneCommands?.degit || `npx degit siiyad/Pixel-Kit/websites/${tpl.slug} ${tpl.slug}`;
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedSlug(tpl.slug);
      window.setTimeout(() => setCopiedSlug((c) => (c === tpl.slug ? null : c)), 1600);
    } catch {
      setCopiedSlug(null);
    }
  };

  return (
    <div className="mx-auto max-w-[1400px] space-y-10 px-5 pb-28 pt-28 lg:px-8">
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-white/10 pb-8">
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] text-emerald-300">
            <GitBranch className="h-3 w-3" /> Separate Git Folder Per Website · MIT Open Source
          </div>
          <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-[-0.035em] text-white sm:text-5xl">
            Websites Marketplace
          </h1>
          <p className="text-base leading-relaxed text-[#a19cb8]">
            {templates.length} complete, runnable Next.js 16 + Tailwind v4 websites. Preview live across breakpoints, inspect every real source file, or clone any site straight from Git with a single shell command.
          </p>
        </div>
        <a
          href="/websites/index.json"
          className="pk-btn-ghost !px-4 !py-2 !text-xs"
        >
          <FolderGit2 className="h-3.5 w-3.5 text-[#a78bfa]" />
          websites/index.json
        </a>
      </header>

      {/* Search + Category Filter */}
      <div className="space-y-4">
        <div className="relative max-w-xl">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a19cb8]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search websites by style, stack, category, or component..."
            className="w-full rounded-full border border-white/12 bg-[#0c0818]/90 py-2.5 pl-10 pr-10 text-sm text-white placeholder-[#7c7696] outline-none focus:border-[#8b5cf6]"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear website search"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[#a19cb8] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
              category === 'all'
                ? 'border-[#8b5cf6] bg-[#8b5cf6]/25 text-white'
                : 'border-white/10 bg-[#0d0919]/70 text-[#a19cb8] hover:text-white'
            }`}
          >
            All <span className="ml-1 font-mono text-[10px] opacity-80">{templates.length}</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                category === cat
                  ? 'border-[#8b5cf6] bg-[#8b5cf6]/25 text-white'
                  : 'border-white/10 bg-[#0d0919]/70 text-[#a19cb8] hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setCategory('favorites')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
              category === 'favorites'
                ? 'border-amber-400/70 bg-amber-500/20 text-amber-100'
                : 'border-white/10 bg-[#0d0919]/70 text-[#a19cb8] hover:text-white'
            }`}
          >
            <Star className={`h-3 w-3 ${category === 'favorites' ? 'fill-amber-300 text-amber-300' : ''}`} />
            Saved <span className="font-mono text-[10px] opacity-80">{favorites.length}</span>
          </button>
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="pk-glass rounded-3xl p-14 text-center">
          <p className="text-base font-medium text-white">No websites match your filters.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
            className="pk-btn-ghost mt-4 !px-4 !py-2 !text-xs"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tpl) => {
            const fav = has(tpl.slug);
            const copied = copiedSlug === tpl.slug;
            return (
              <article
                key={tpl.slug}
                className="pk-glass-card flex flex-col justify-between overflow-hidden rounded-3xl"
              >
                <div>
                  <Link href={`/templates/${tpl.slug}`} className="block">
                    <SiteThumb tpl={tpl} />
                  </Link>
                  <div className="space-y-3 p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/templates/${tpl.slug}`}
                          className="font-[family-name:var(--font-display)] text-lg font-semibold text-white transition hover:text-[#c4b5fd]"
                        >
                          {tpl.name}
                        </Link>
                        <div className="mt-0.5 flex items-center gap-2 font-mono text-[11px] text-[#7c7696]">
                          <span>{tpl.sections.length} sections</span>
                          {tpl.fileCount ? (
                            <>
                              <span>·</span>
                              <span>{tpl.fileCount} files</span>
                              <span>·</span>
                              <span>{formatBytes(tpl.zipSizeBytes)}</span>
                            </>
                          ) : null}
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label={fav ? `Remove ${tpl.name} from saved` : `Save ${tpl.name}`}
                        onClick={() => toggle(tpl.slug)}
                        className={`flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border transition ${
                          fav
                            ? 'border-amber-400/50 bg-amber-500/15 text-amber-300'
                            : 'border-white/10 bg-white/[0.03] text-[#7c7696] hover:text-white'
                        }`}
                      >
                        <Star className={`h-3.5 w-3.5 ${fav ? 'fill-amber-300' : ''}`} />
                      </button>
                    </div>
                    <p className="line-clamp-2 text-xs leading-relaxed text-[#a19cb8]">{tpl.description}</p>
                    <div className="flex flex-wrap gap-1.5">
                      <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                        {tpl.license || 'MIT'}
                      </span>
                      {(tpl.componentsUsed || []).map((c) => (
                        <span
                          key={c}
                          className="rounded-full border border-[#8b5cf6]/30 bg-[#8b5cf6]/10 px-2 py-0.5 font-mono text-[10px] text-[#d7d2ec]"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-white/8 px-5 py-4">
                  <Link href={`/templates/${tpl.slug}`} className="pk-btn-primary flex-1 !px-3.5 !py-2 !text-xs">
                    Preview &amp; Code <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => void copyGitCmd(tpl)}
                    title="Copy degit shell download command"
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-3 py-2 font-mono text-[11px] font-medium text-[#d7d2ec] transition hover:border-[#8b5cf6] hover:text-white"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Terminal className="h-3.5 w-3.5" />}
                    {copied ? 'Copied' : 'Git'}
                  </button>
                  <a
                    href={`/downloads/${tpl.slug}.zip`}
                    download
                    aria-label={`Download ${tpl.name} ZIP`}
                    title="Download standalone ZIP"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-[#d7d2ec] transition hover:border-white/25 hover:text-white"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={`/preview/templates/${tpl.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${tpl.name} full preview`}
                    title="Open isolated preview"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-[#d7d2ec] transition hover:border-white/25 hover:text-white"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
