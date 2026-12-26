'use client';

import { ArrowRight, Code2, FileText, Layers, Search, Wrench, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { usePrefs } from './PreferencesProvider';

interface SearchEntry {
  title: string;
  href: string;
  group: string;
  description: string;
  keywords?: string[];
}

export function CommandPalette() {
  const { searchOpen, setSearchOpen } = usePrefs();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<SearchEntry[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!searchOpen) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    if (items.length === 0) {
      fetch('/search-index.json')
        .then((res) => (res.ok ? res.json() : []))
        .then((data) => {
          if (Array.isArray(data)) setItems(data as SearchEntry[]);
        })
        .catch(() => {});
    }
    return () => window.clearTimeout(timer);
  }, [searchOpen, items.length]);

  const closePalette = () => {
    setQuery('');
    setActiveIndex(0);
    setSearchOpen(false);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 14);
    return items
      .filter((item) => {
        const hay = `${item.title} ${item.group} ${item.description} ${(item.keywords || []).join(' ')}`.toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 16);
  }, [items, query]);

  const selectItem = (item: SearchEntry) => {
    closePalette();
    router.push(item.href);
  };

  const iconFor = (group: string) => {
    const g = group.toLowerCase();
    if (g.includes('tool') || g.includes('builder')) return <Wrench className="h-3.5 w-3.5 text-[var(--text-muted)]" />;
    if (g.includes('website') || g.includes('template')) return <Layers className="h-3.5 w-3.5 text-[var(--text-muted)]" />;
    if (g.includes('doc') || g.includes('start')) return <FileText className="h-3.5 w-3.5 text-[var(--text-muted)]" />;
    return <Code2 className="h-3.5 w-3.5 text-[var(--text-muted)]" />;
  };

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Search Pixel-Kit"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/70 px-4 pt-[12vh] backdrop-blur-sm"
          onClick={closePalette}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -6 }}
            transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[560px] overflow-hidden rounded-[20px] border border-[var(--shell-border-strong)] bg-[var(--bg-card)] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-[var(--inset-divider)] px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setActiveIndex((prev) => Math.min(filtered.length - 1, prev + 1));
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setActiveIndex((prev) => Math.max(0, prev - 1));
                  } else if (e.key === 'Enter' && filtered[activeIndex]) {
                    e.preventDefault();
                    selectItem(filtered[activeIndex]);
                  }
                }}
                placeholder="Search 67 components, 6 websites, or tools..."
                className="w-full bg-transparent text-[14px] text-[var(--text-primary)] placeholder-[var(--text-dimmed)] outline-none"
              />
              <button
                type="button"
                aria-label="Close search"
                onClick={closePalette}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[8px] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="max-h-[360px] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="px-4 py-10 text-center text-[13px] text-[var(--text-muted)]">
                  No results match &ldquo;{query}&rdquo;.
                </div>
              ) : (
                filtered.map((item, idx) => (
                  <button
                    key={item.href}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => selectItem(item)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-[10px] px-3 py-2.5 text-left transition ${
                      idx === activeIndex
                        ? 'bg-[var(--bg-body)] text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[var(--bg-elevated)]">
                        {iconFor(item.group)}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-[13.5px] font-medium text-[var(--text-primary)]">{item.title}</div>
                        <div className="truncate text-[12px] text-[var(--text-muted)]">{item.description}</div>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="rounded-[6px] bg-[var(--code-chip)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                        {item.group}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                    </div>
                  </button>
                ))
              )}
            </div>
            <div className="flex items-center justify-between border-t border-[var(--inset-divider)] px-4 py-2 font-mono text-[11px] text-[var(--text-dimmed)]">
              <span>↑↓ navigate · ↵ open</span>
              <span>ESC close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
