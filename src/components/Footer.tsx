import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { GENERATED_COMPONENT_SUMMARIES } from '@/generated/registry-index';
import { GENERATED_WEBSITES } from '@/generated/websites-index';
import { BrandMark } from './BrandMark';

export function Footer() {
  const totalComp = GENERATED_COMPONENT_SUMMARIES.length;
  const totalSites = GENERATED_WEBSITES.length;

  return (
    <footer className="mt-16 overflow-x-clip border-t border-[var(--inset-divider)] bg-[var(--bg-body)]">
      {/* Final CTA Block matching React Bits 2.0 */}
      <div className="mx-auto max-w-[1324px] px-5 pt-20 pb-16 text-center lg:px-7">
        <h2 className="font-[var(--font-sans)] text-[clamp(32px,3.6vw,48px)] font-medium leading-[1.06] tracking-[-0.042em] text-[var(--text-primary)]">
          Build something people remember.
        </h2>
        <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-[var(--text-muted)]">
          {totalComp} animated React components and {totalSites} standalone Git-ready websites. Completely free, MIT licensed, zero paywalls.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
          <Link href="/components" className="rb-btn-primary h-11 px-5 text-[14px]">
            Browse free components
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/templates" className="rb-btn-ghost h-11 px-5 text-[14px]">
            Explore {totalSites} websites
          </Link>
        </div>
      </div>

      {/* 3-Column Links matching React Bits 2.0 */}
      <div className="mx-auto grid max-w-[1324px] gap-10 border-t border-[var(--inset-divider)] px-5 py-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:px-7">
        <div className="space-y-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-[17px] font-medium tracking-[-0.03em] text-[var(--text-primary)]"
          >
            <BrandMark size={20} />
            <span>Pixel-Kit</span>
          </Link>
          <p className="max-w-xs text-[13.5px] leading-relaxed text-[var(--text-muted)]">
            Animated React components.
            <br />
            Open source. Fully customizable.
          </p>
          <p className="pt-2 text-[12px] text-[var(--text-dimmed)]">
            MIT License · JS · TS · CSS · Tailwind v4
          </p>
        </div>

        <div className="space-y-3">
          <div className="text-[13px] font-medium text-[var(--text-primary)]">Community</div>
          <ul className="space-y-2 text-[13px] text-[var(--text-muted)]">
            <li><a href="https://github.com/siiyad/Pixel-Kit" target="_blank" rel="noreferrer" className="transition hover:text-[var(--text-primary)]">GitHub</a></li>
            <li><a href="/llms.txt" className="transition hover:text-[var(--text-primary)]">llms.txt</a></li>
            <li><a href="/r/registry.json" className="transition hover:text-[var(--text-primary)]">registry.json</a></li>
            <li><a href="/websites/index.json" className="transition hover:text-[var(--text-primary)]">websites/index.json</a></li>
          </ul>
        </div>

        <div className="space-y-3">
          <div className="text-[13px] font-medium text-[var(--text-primary)]">Product</div>
          <ul className="space-y-2 text-[13px] text-[var(--text-muted)]">
            <li><Link href="/components" className="transition hover:text-[var(--text-primary)]">Components</Link></li>
            <li><Link href="/docs" className="transition hover:text-[var(--text-primary)]">Docs</Link></li>
            <li><Link href="/tools" className="transition hover:text-[var(--text-primary)]">Tools</Link></li>
            <li><Link href="/docs/mcp" className="transition hover:text-[var(--text-primary)]">MCP &amp; Agents</Link></li>
          </ul>
        </div>

        <div className="space-y-3">
          <div className="text-[13px] font-medium text-[var(--text-primary)]">Websites</div>
          <ul className="space-y-2 text-[13px] text-[var(--text-muted)]">
            <li><Link href="/templates" className="transition hover:text-[var(--text-primary)]">All Websites</Link></li>
            <li><Link href="/templates/obsidian-ai" className="transition hover:text-[var(--text-primary)]">Obsidian AI</Link></li>
            <li><Link href="/templates/pulse-analytics" className="transition hover:text-[var(--text-primary)]">Pulse Analytics</Link></li>
            <li><Link href="/templates/lumen-commerce" className="transition hover:text-[var(--text-primary)]">Lumen Store</Link></li>
          </ul>
        </div>
      </div>

      {/* Halftone Dotted Wordmark across bottom */}
      <div aria-hidden="true" className="pointer-events-none mx-auto max-w-[1440px] select-none overflow-hidden px-4 pb-2 text-center">
        <div className="rb-footer-wordmark whitespace-nowrap font-[var(--font-sans)] text-[clamp(76px,17vw,220px)] font-bold leading-[0.82] tracking-[-0.055em]">
          Pixel-Kit
        </div>
      </div>
    </footer>
  );
}
