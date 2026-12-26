import Link from 'next/link';
import { BrandMark } from './BrandMark';

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#05000c]">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <Link href="/" className="inline-flex items-center gap-2.5 text-base font-semibold text-white">
            <BrandMark size={24} />
            <span className="font-[family-name:var(--font-display)]">Pixel-Kit</span>
          </Link>
          <p className="max-w-xs text-sm leading-relaxed text-[#a19cb8]">
            Animated React components, interactive browser studios, and an AI-ready static registry built for zero-backend speed.
          </p>
        </div>

        <div className="space-y-3">
          <div className="text-xs font-semibold text-white">Marketplace</div>
          <ul className="space-y-2 text-sm text-[#a19cb8]">
            <li><Link href="/components" className="transition hover:text-white">Components Browser</Link></li>
            <li><Link href="/templates" className="transition hover:text-white">Websites Marketplace</Link></li>
            <li><Link href="/docs" className="transition hover:text-white">Documentation</Link></li>
            <li><Link href="/docs/get-started/installation" className="transition hover:text-white">Installation</Link></li>
          </ul>
        </div>

        <div className="space-y-3">
          <div className="text-xs font-semibold text-white">Studio &amp; Tools</div>
          <ul className="space-y-2 text-sm text-[#a19cb8]">
            <li><Link href="/tools/background-studio" className="transition hover:text-white">Background Studio</Link></li>
            <li><Link href="/tools/center-stage" className="transition hover:text-white">Center Stage</Link></li>
            <li><Link href="/builder" className="transition hover:text-white">Landing Builder</Link></li>
            <li><a href="https://github.com/siiyad/Pixel-Kit" target="_blank" rel="noreferrer" className="transition hover:text-white">GitHub Source</a></li>
          </ul>
        </div>

        <div className="space-y-3">
          <div className="text-xs font-semibold text-white">AI &amp; Registry</div>
          <ul className="space-y-2 text-sm text-[#a19cb8]">
            <li><Link href="/docs/mcp" className="transition hover:text-white">MCP &amp; Agent Kit</Link></li>
            <li><a href="/llms.txt" className="transition hover:text-white">llms.txt</a></li>
            <li><a href="/r/registry.json" className="transition hover:text-white">registry.json</a></li>
            <li><a href="/websites/index.json" className="transition hover:text-white">websites/index.json</a></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5 text-xs text-[#7c7696]">
          <span>Pixel-Kit · 100% free &amp; open-source (MIT) · zero Pro paywalls</span>
          <span className="font-mono">JS · TS · CSS · Tailwind v4 · Git</span>
        </div>
      </div>
    </footer>
  );
}
