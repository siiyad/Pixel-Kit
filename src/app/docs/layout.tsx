import { ArrowUpRight, FolderGit2 } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { DocsSidebar } from '@/components/DocsSidebar';
import { GENERATED_WEBSITES } from '@/generated/websites-index';

export default function DocsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-[1680px] flex-col gap-6 px-5 pb-20 pt-[84px] lg:flex-row lg:items-start lg:gap-7 lg:px-7">
      <DocsSidebar />
      <div className="min-w-0 flex-1">{children}</div>

      {/* Right Rail matching React Bits 2.0 (free open-source Websites promo — zero paywall) */}
      <aside className="hidden w-[268px] shrink-0 space-y-3 xl:block">
        <div className="sticky top-[84px] space-y-3">
          <div className="rb-card overflow-hidden p-5">
            <div className="mb-4 flex items-center gap-2 text-[13px] font-medium text-[var(--text-primary)]">
              <FolderGit2 className="h-4 w-4 text-[var(--text-muted)]" />
              <span>Pixel-Kit</span>
              <span className="rounded-[5px] border border-[var(--shell-border-strong)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                MIT
              </span>
            </div>
            <h3 className="text-[17px] font-medium leading-tight tracking-[-0.025em] text-[var(--text-primary)]">
              Ship the whole site
            </h3>
            <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--text-muted)]">
              {GENERATED_WEBSITES.length} complete Next.js 16 + Tailwind v4 starter websites stored separately in Git — free to preview, inspect, and clone.
            </p>
            <div className="mt-4 space-y-1.5">
              {GENERATED_WEBSITES.slice(0, 3).map((site) => (
                <Link
                  key={site.slug}
                  href={`/templates/${site.slug}`}
                  className="flex items-center justify-between rounded-[9px] bg-[var(--bg-body)] px-3 py-2 text-[12px] text-[var(--text-secondary)] ring-1 ring-[var(--inset-border)] transition hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                >
                  <span className="truncate">{site.name}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                </Link>
              ))}
            </div>
            <Link
              href="/templates"
              className="rb-btn-primary mt-4 h-9 w-full text-[12.5px]"
            >
              Explore all {GENERATED_WEBSITES.length} websites
            </Link>
          </div>

          <div className="rb-card space-y-2.5 p-4 text-[12px]">
            <div className="font-medium text-[var(--text-primary)]">Open Source</div>
            <p className="leading-relaxed text-[var(--text-muted)]">
              Every component ships in JS, TS, plain CSS, and Tailwind v4 with zero Pro locks.
            </p>
            <div className="flex flex-col gap-1 pt-1">
              <a
                href="https://github.com/siiyad/Pixel-Kit"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-[8px] px-2.5 py-1.5 text-[var(--text-muted)] transition hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
              >
                <span>GitHub Repository</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href="/llms.txt"
                className="flex items-center justify-between rounded-[8px] px-2.5 py-1.5 text-[var(--text-muted)] transition hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
              >
                <span>llms.txt</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href="/r/registry.json"
                className="flex items-center justify-between rounded-[8px] px-2.5 py-1.5 text-[var(--text-muted)] transition hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
              >
                <span>registry.json</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
