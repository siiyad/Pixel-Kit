'use client';

import { Menu, Search, X } from 'lucide-react';

function GitHubIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { BrandMark } from './BrandMark';
import { usePrefs } from './PreferencesProvider';

const NAV_LINKS = [
  { label: 'Components', href: '/components' },
  { label: 'Websites', href: '/templates' },
  { label: 'Tools', href: '/tools' },
  { label: 'Docs', href: '/docs' },
  { label: 'MCP', href: '/docs/mcp' },
];

export function FloatingNav() {
  const pathname = usePathname();
  const { setSearchOpen } = usePrefs();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    if (href === '/docs') return pathname.startsWith('/docs') && !pathname.startsWith('/docs/mcp');
    return pathname.startsWith(href);
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-4 z-40 flex flex-col items-center px-4">
      <nav
        aria-label="Primary navigation"
        className="pk-glass-strong pointer-events-auto flex w-full max-w-6xl items-center justify-between gap-2 rounded-full px-3 py-2 shadow-[0_12px_40px_rgba(0,0,0,0.45)]"
      >
        <Link href="/" className="flex items-center gap-2.5 rounded-full pl-1 pr-2 text-sm font-semibold tracking-tight text-white">
          <BrandMark size={24} />
          <span className="font-[family-name:var(--font-display)]">Pixel-Kit</span>
        </Link>

        <div className="hidden items-center gap-0.5 md:flex">
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                  active ? 'bg-white/12 text-white' : 'text-[#a19cb8] hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Open command search"
            className="hidden cursor-pointer items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs text-[#a19cb8] transition hover:border-white/24 hover:text-white sm:inline-flex"
          >
            <Search className="h-3.5 w-3.5" />
            <span>Search</span>
            <kbd className="rounded border border-white/12 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-[#c4b5fd]">
              Ctrl K
            </kbd>
          </button>

          <a
            href="https://github.com/siiyad/Pixel-Kit"
            target="_blank"
            rel="noreferrer"
            aria-label="Pixel-Kit on GitHub"
            className="hidden h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-[#d7d2ec] transition hover:border-white/24 hover:text-white sm:inline-flex"
          >
            <GitHubIcon className="h-4 w-4" />
          </a>

          <Link href="/components" className="pk-btn-primary hidden !px-4 !py-1.5 !text-[13px] sm:inline-flex">
            Explore Free
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="pk-glass-strong pointer-events-auto mt-2 flex w-full max-w-sm flex-col gap-1 rounded-2xl p-3 md:hidden">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${
              pathname === '/' ? 'bg-[#8b5cf6]/20 text-white' : 'text-[#d7d2ec]'
            }`}
          >
            Home
          </Link>
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                isActive(link.href) ? 'bg-[#8b5cf6]/20 text-white' : 'text-[#d7d2ec]'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/builder"
            onClick={() => setMobileOpen(false)}
            className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#d7d2ec]"
          >
            Landing Builder
          </Link>
          <a
            href="https://github.com/siiyad/Pixel-Kit"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#d7d2ec]"
          >
            <GitHubIcon className="h-4 w-4" /> GitHub Repository
          </a>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              setSearchOpen(true);
            }}
            className="mt-1 flex cursor-pointer items-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-[#a19cb8]"
          >
            <Search className="h-4 w-4" /> Search Registry
          </button>
        </div>
      )}
    </header>
  );
}
