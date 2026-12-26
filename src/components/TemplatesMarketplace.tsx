'use client';

import { ArrowRight, Check, Download, ExternalLink, FolderGit2, Search, Star, Terminal, X } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { TemplateSpec } from '@/lib/catalog';
import { useFavoriteWebsites } from './useFavorites';
import { WebsiteMiniMockup } from './WebsiteMiniMockup';

function formatBytes(bytes?: number): string {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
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
    <div className="mx-auto max-w-[1440px] space-y-7 px-5 pb-24 pt-24 lg:px-7">
      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-[var(--inset-divider)] pb-7">
        <div className="max-w-2xl space-y-2.5">
          <h1 className="font-[var(--font-sans)] text-[clamp(34px,3.6vw,46px)] font-medium leading-[1.06] tracking-[-0.042em] text-[var(--text-primary)]">
            Websites
          </h1>
          <p className="text-[15.5px] leading-relaxed text-[var(--text-muted)]">
            {templates.length} complete Next.js 16 + Tailwind v4 starter websites stored separately in Git. Preview live, inspect every source file, or clone with a single shell command.
          </p>
        </div>
        <a href="/websites/index.json" className="rb-btn-ghost h-9 px-3.5 text-[12.5px]">
          <FolderGit2 className="h-3.5 w-3.5 text-[var(--text-muted)]" />
          websites/index.json
        </a>
      </header>

      <div className="space-y-3.5">
        <div className="relative max-w-xl">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-dimmed)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search websites by category, stack, or component..."
            className="h-10 w-full rounded-[11px] bg-[var(--bg-card)] pl-10 pr-10 text-[13.5px] text-[var(--text-primary)] placeholder-[var(--text-dimmed)] ring-1 ring-[var(--inset-border)] outline-none focus:ring-[var(--border-primary)]"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear website search"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`cursor-pointer rounded-[9px] px-3 py-1.5 text-[12.5px] font-medium transition ${
              category === 'all'
                ? 'bg-[var(--text-primary)] text-[var(--bg-body)]'
                : 'bg-[var(--bg-card)] text-[var(--text-muted)] ring-1 ring-[var(--inset-border)] hover:text-[var(--text-primary)]'
            }`}
          >
            All <span className="ml-1 font-mono text-[10.5px] opacity-75">{templates.length}</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`cursor-pointer rounded-[9px] px-3 py-1.5 text-[12.5px] font-medium transition ${
                category === cat
                  ? 'bg-[var(--text-primary)] text-[var(--bg-body)]'
                  : 'bg-[var(--bg-card)] text-[var(--text-muted)] ring-1 ring-[var(--inset-border)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setCategory('favorites')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[9px] px-3 py-1.5 text-[12.5px] font-medium transition ${
              category === 'favorites'
                ? 'bg-[var(--text-primary)] text-[var(--bg-body)]'
                : 'bg-[var(--bg-card)] text-[var(--text-muted)] ring-1 ring-[var(--inset-border)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Star className={`h-3 w-3 ${category === 'favorites' ? 'fill-current' : ''}`} />
            Saved <span className="font-mono text-[10.5px] opacity-75">{favorites.length}</span>
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rb-card p-14 text-center">
          <p className="text-[15px] font-medium text-[var(--text-primary)]">No websites match your filters.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
            className="rb-btn-ghost mt-4 h-9 px-4 text-[12.5px]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tpl) => {
            const fav = has(tpl.slug);
            const copied = copiedSlug === tpl.slug;
            return (
              <article key={tpl.slug} className="rb-card flex flex-col justify-between gap-3.5 p-2.5">
                <div className="space-y-3">
                  <Link href={`/templates/${tpl.slug}`} className="block overflow-hidden rounded-[14px]">
                    <WebsiteMiniMockup tpl={tpl} />
                  </Link>
                  <div className="space-y-2 px-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/templates/${tpl.slug}`}
                          className="text-[16px] font-medium tracking-[-0.02em] text-[var(--text-primary)] transition hover:opacity-80"
                        >
                          {tpl.name}
                        </Link>
                        <div className="mt-0.5 flex items-center gap-2 font-mono text-[11px] text-[var(--text-dimmed)]">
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
                        className={`flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[8px] transition ${
                          fav
                            ? 'bg-[var(--bg-elevated)] text-[#fafafa]'
                            : 'text-[var(--text-dimmed)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <Star className={`h-3.5 w-3.5 ${fav ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                    <p className="line-clamp-2 text-[12.5px] leading-relaxed text-[var(--text-muted)]">{tpl.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 border-t border-[var(--inset-divider)] px-2 pb-1 pt-2.5">
                  <Link href={`/templates/${tpl.slug}`} className="rb-btn-primary h-9 flex-1 text-[12.5px]">
                    Preview &amp; Code <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => void copyGitCmd(tpl)}
                    title="Copy degit download command"
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] bg-[var(--bg-body)] px-3 font-mono text-[11px] font-medium text-[var(--text-primary)] ring-1 ring-[var(--inset-border)] transition hover:bg-[var(--bg-elevated)]"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-[#4ade80]" /> : <Terminal className="h-3.5 w-3.5 text-[var(--text-muted)]" />}
                    {copied ? 'Copied' : 'Git'}
                  </button>
                  <a
                    href={`/downloads/${tpl.slug}.zip`}
                    download
                    aria-label={`Download ${tpl.name} ZIP`}
                    title="Download ZIP"
                    className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--bg-body)] text-[var(--text-muted)] ring-1 ring-[var(--inset-border)] transition hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={`/preview/templates/${tpl.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${tpl.name} full preview`}
                    title="Open isolated preview"
                    className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--bg-body)] text-[var(--text-muted)] ring-1 ring-[var(--inset-border)] transition hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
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
