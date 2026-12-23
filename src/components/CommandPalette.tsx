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
    if (!q) return items.slice(0, 12);
    return items
      .filter((item) => {
        const hay = `${item.title} ${item.group} ${item.description} ${(item.keywords || []).join(' ')}`.toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 14);
  }, [items, query]);

  const selectItem = (item: SearchEntry) => {
    closePalette();
    router.push(item.href);
  };

  const iconFor = (group: string) => {
    if (group.toLowerCase().includes('tool') || group.toLowerCase().includes('builder')) return <Wrench className="h-4 w-4 text-[#a78bfa]" />;
    if (group.toLowerCase().includes('template')) return <Layers className="h-4 w-4 text-[#a78bfa]" />;
    if (group.toLowerCase().includes('doc') || group.toLowerCase().includes('start')) return <FileText className="h-4 w-4 text-[#a78bfa]" />;
    return <Code2 className="h-4 w-4 text-[#a78bfa]" />;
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
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-[12vh] backdrop-blur-sm"
          onClick={closePalette}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/14 bg-[#0d0919]/95 shadow-2xl backdrop-blur-2xl"
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-[#a19cb8]" />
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
                placeholder="Search components, shaders, tools, or templates..."
                className="w-full bg-transparent text-sm text-white placeholder-[#7c7696] outline-none"
              />
              <button
                type="button"
                aria-label="Close search"
                onClick={closePalette}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-[#a19cb8] hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="max-h-[360px] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-[#a19cb8]">
                  No results match &ldquo;{query}&rdquo;.
                </div>
              ) : (
                filtered.map((item, idx) => (
                  <button
                    key={item.href}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => selectItem(item)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition ${
                      idx === activeIndex ? 'bg-[#8b5cf6]/20 text-white' : 'text-[#d7d2ec] hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04]">
                        {iconFor(item.group)}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-white">{item.title}</div>
                        <div className="truncate text-xs text-[#a19cb8]">{item.description}</div>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] font-mono text-[#a19cb8]">
                        {item.group}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#a19cb8]" />
                    </div>
                  </button>
                ))
              )}
            </div>
            <div className="flex items-center justify-between border-t border-white/10 px-4 py-2 text-[11px] font-mono text-[#7c7696]">
              <span>Arrow keys to navigate · Enter to open</span>
              <span>ESC to close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
