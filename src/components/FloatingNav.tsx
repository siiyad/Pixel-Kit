'use client';

import { Menu, Search, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { BrandMark } from './BrandMark';
import { usePrefs } from './PreferencesProvider';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Docs', href: '/docs' },
  { label: 'Tools', href: '/tools' },
  { label: 'Templates', href: '/templates' },
  { label: 'Agent Kit', href: '/docs/mcp' },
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
        className="pk-glass-strong pointer-events-auto flex w-full max-w-5xl items-center justify-between gap-2 rounded-full px-3 py-2 shadow-[0_12px_40px_rgba(0,0,0,0.45)]"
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

          <Link href="/docs/text-animations/split-text" className="pk-btn-primary hidden !px-4 !py-1.5 !text-[13px] sm:inline-flex">
            Browse Components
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
