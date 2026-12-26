'use client';

import { Menu, Moon, Search, SlidersHorizontal, Sun, X } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { BrandMark } from './BrandMark';
import { usePrefs, type PackageManager } from './PreferencesProvider';

function GitHubIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

const NAV_LINKS = [
  { label: 'Docs', href: '/docs' },
  { label: 'Components', href: '/components' },
  { label: 'Websites', href: '/templates' },
  { label: 'Tools', href: '/tools' },
  { label: 'MCP', href: '/docs/mcp' },
];

const PM_OPTIONS: PackageManager[] = ['npm', 'pnpm', 'yarn', 'bun'];

export function FloatingNav() {
  const pathname = usePathname();
  const { lang, style, pm, theme, setLang, setStyle, setPm, toggleTheme, setSearchOpen } = usePrefs();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const prefsRef = useRef<HTMLDivElement | null>(null);

  const isLanding = pathname === '/';
  const isDocsOrInner = !isLanding;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!prefsOpen) return;
    const onClick = (e: MouseEvent) => {
      if (prefsRef.current && !prefsRef.current.contains(e.target as Node)) {
        setPrefsOpen(false);
      }
    };
    window.addEventListener('mousedown', onClick);
    return () => window.removeEventListener('mousedown', onClick);
  }, [prefsOpen]);

  const isActive = (href: string) => {
    if (href === '/docs') return pathname.startsWith('/docs') && !pathname.startsWith('/docs/mcp');
    return pathname.startsWith(href);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${
        isLanding
          ? scrolled
            ? 'rb-navbar-scrolled'
            : 'bg-transparent'
          : 'bg-[var(--bg-body)] border-b border-[var(--inset-divider)]'
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-16 w-full max-w-[1920px] items-center justify-between gap-4 px-5 lg:px-7"
      >
        {/* Left: Brand + / divider + Nav Links */}
        <div className="flex items-center">
          <Link
            href="/"
            className="flex items-center gap-2 text-[15px] font-medium tracking-[-0.025em] text-[var(--text-primary)]"
          >
            <BrandMark size={19} />
            <span>Pixel-Kit</span>
          </Link>

          <span
            aria-hidden="true"
            className="ml-4 mr-2 hidden select-none text-[18px] font-light text-[var(--text-dimmed)] md:inline"
          >
            /
          </span>

          <div
            className="hidden items-center gap-0.5 md:flex"
            onMouseLeave={() => setHoveredHref(null)}
          >
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              const showPill = hoveredHref === link.href || (hoveredHref === null && active);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onMouseEnter={() => setHoveredHref(link.href)}
                  className={`relative rounded-[11px] px-3 py-2 text-[13px] font-medium transition-colors duration-150 ${
                    active || hoveredHref === link.href
                      ? 'text-[var(--text-primary)]'
                      : isLanding
                        ? 'text-[var(--text-secondary)]'
                        : 'text-[var(--text-muted)]'
                  }`}
                >
                  {showPill && (
                    <motion.span
                      layoutId="rb-nav-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 -z-10 rounded-[11px] bg-[var(--bg-card)] ring-1 ring-[var(--inset-border)]"
                    />
                  )}
                  {link.label}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Right: Search + Prefs + Theme + GitHub + CTA */}
        <div className="flex items-center gap-2">
          {isDocsOrInner && (
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search components"
              className="hidden h-9 w-[196px] cursor-pointer items-center justify-between rounded-[11px] bg-[var(--bg-card)] pl-3.5 pr-2.5 text-[12px] text-[var(--text-muted)] transition hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] lg:inline-flex"
            >
              <span className="inline-flex items-center gap-2">
                <Search className="h-3.5 w-3.5" />
                <span>Search components</span>
              </span>
              <kbd className="rounded-[6px] bg-[var(--code-chip)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                /
              </kbd>
            </button>
          )}

          {/* Preferences Popover */}
          {isDocsOrInner && (
            <div ref={prefsRef} className="relative hidden sm:block">
              <button
                type="button"
                aria-label="Code preferences"
                aria-expanded={prefsOpen}
                onClick={() => setPrefsOpen((v) => !v)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[11px] bg-[var(--bg-card)] text-[var(--text-muted)] transition hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
              >
                <SlidersHorizontal className="h-4 w-4" />
              </button>

              {prefsOpen && (
                <div className="rb-card absolute right-0 top-11 z-50 w-[264px] space-y-4 rounded-[16px] p-4 shadow-2xl">
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-medium text-[var(--text-muted)]">Language</div>
                    <div className="grid grid-cols-2 gap-1 rounded-[10px] bg-[var(--bg-body)] p-1">
                      {(['JS', 'TS'] as const).map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setLang(item)}
                          className={`cursor-pointer rounded-[7px] py-1.5 text-[12px] font-medium transition ${
                            lang === item
                              ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          {item === 'JS' ? 'JavaScript' : 'TypeScript'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[11px] font-medium text-[var(--text-muted)]">Styling</div>
                    <div className="grid grid-cols-2 gap-1 rounded-[10px] bg-[var(--bg-body)] p-1">
                      {(['CSS', 'TW'] as const).map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setStyle(item)}
                          className={`cursor-pointer rounded-[7px] py-1.5 text-[12px] font-medium transition ${
                            style === item
                              ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          {item === 'CSS' ? 'Plain CSS' : 'Tailwind'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[11px] font-medium text-[var(--text-muted)]">Package Manager</div>
                    <div className="grid grid-cols-4 gap-1 rounded-[10px] bg-[var(--bg-body)] p-1">
                      {PM_OPTIONS.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setPm(item)}
                          className={`cursor-pointer rounded-[7px] py-1 font-mono text-[11px] transition ${
                            pm === item
                              ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            className="hidden h-9 w-9 cursor-pointer items-center justify-center rounded-[11px] bg-[var(--bg-card)] text-[var(--text-muted)] transition hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] sm:flex"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* GitHub */}
          <a
            href="https://github.com/siiyad/Pixel-Kit"
            target="_blank"
            rel="noreferrer"
            className="hidden h-9 items-center gap-1.5 rounded-[11px] bg-[var(--bg-card)] px-3 text-[13px] font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-elevated)] sm:inline-flex"
          >
            <GitHubIcon className="h-4 w-4" />
            <span className="hidden lg:inline">GitHub</span>
          </a>

          {/* Primary CTA (11px solid white button matching React Bits) */}
          <Link
            href={isLanding ? '/templates' : '/templates'}
            className="hidden h-9 items-center rounded-[11px] bg-[var(--text-primary)] px-4 text-[13px] font-semibold text-[var(--bg-body)] transition hover:opacity-90 sm:inline-flex"
          >
            Browse Websites
          </Link>

          {/* Mobile Search & Menu */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search registry"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[11px] bg-[var(--bg-card)] text-[var(--text-primary)] lg:hidden"
          >
            <Search className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[11px] bg-[var(--bg-card)] text-[var(--text-primary)] md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-[var(--inset-divider)] bg-[var(--bg-body)] px-5 pb-5 pt-3 md:hidden">
          <div className="flex flex-col gap-1">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className={`rounded-[10px] px-3 py-2 text-[14px] font-medium ${
                pathname === '/' ? 'bg-[var(--bg-card)] text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
              }`}
            >
              Home
            </Link>
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-[10px] px-3 py-2 text-[14px] font-medium ${
                  isActive(link.href) ? 'bg-[var(--bg-card)] text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 flex items-center gap-2 border-t border-[var(--inset-divider)] pt-3">
              <button
                type="button"
                onClick={toggleTheme}
                className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[var(--bg-card)] py-2 text-[13px] font-medium text-[var(--text-primary)]"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                {theme === 'dark' ? 'Light' : 'Dark'}
              </button>
              <a
                href="https://github.com/siiyad/Pixel-Kit"
                target="_blank"
                rel="noreferrer"
                className="flex flex-1 items-center justify-center gap-2 rounded-[10px] bg-[var(--bg-card)] py-2 text-[13px] font-medium text-[var(--text-primary)]"
              >
                <GitHubIcon className="h-4 w-4" /> GitHub
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
