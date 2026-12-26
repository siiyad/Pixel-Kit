'use client';

import {
  ChevronDown,
  Image as ImageIcon,
  LayoutGrid,
  MousePointerClick,
  Search,
  Shapes,
  Sparkles,
  Type,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMemo, useState } from 'react';
import { CATEGORIES, GET_STARTED_LINKS, type CategorySlug } from '@/lib/catalog';
import { GENERATED_REGISTRY_ORDER } from '@/generated/registry-index';

type PickerKey = 'all' | CategorySlug;

const PICKER_ITEMS: { key: PickerKey; label: string; icon: typeof LayoutGrid }[] = [
  { key: 'all', label: 'All', icon: LayoutGrid },
  { key: 'text-animations', label: 'Text', icon: Type },
  { key: 'components', label: 'Components', icon: Shapes },
  { key: 'micro', label: 'Micro', icon: MousePointerClick },
  { key: 'animations', label: 'Animations', icon: Sparkles },
  { key: 'backgrounds', label: 'Backgrounds', icon: ImageIcon },
];

export function DocsSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [filterCat, setFilterCat] = useState<PickerKey>('all');
  const [query, setQuery] = useState('');

  const filteredByCategory = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATEGORIES.filter((cat) => filterCat === 'all' || cat.slug === filterCat)
      .map((cat) => ({
        cat,
        items: GENERATED_REGISTRY_ORDER.filter(
          (i) => i.category === cat.slug && (!q || i.name.toLowerCase().includes(q) || i.slug.includes(q))
        ),
      }))
      .filter((group) => group.items.length > 0);
  }, [filterCat, query]);

  const navContent = (
    <div className="flex h-full flex-col">
      {/* Top fixed controls */}
      <div className="space-y-2.5 p-2.5 pb-3">
        <Link
          href="/components"
          onClick={() => setMobileOpen(false)}
          className="flex h-10 w-full items-center gap-2.5 rounded-[12px] bg-[var(--bg-body)] px-3 text-[13px] font-medium text-[var(--text-primary)] ring-1 ring-[var(--inset-border)] transition hover:bg-[var(--bg-elevated)]"
        >
          <LayoutGrid className="h-3.5 w-3.5 text-[var(--text-muted)]" />
          <span>Browse all components</span>
        </Link>

        {/* 6-Icon Category Picker matching React Bits 2.0 */}
        <div
          role="tablist"
          aria-label="Filter category"
          className="grid grid-cols-6 gap-0.5 rounded-[12px] bg-[var(--bg-body)] p-1 ring-1 ring-[var(--inset-border)]"
        >
          {PICKER_ITEMS.map(({ key, label, icon: Icon }) => {
            const active = filterCat === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                title={label}
                aria-label={label}
                onClick={() => setFilterCat(key)}
                className={`flex h-8 cursor-pointer items-center justify-center rounded-[8px] transition ${
                  active
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            );
          })}
        </div>

        {/* Filter input */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-dimmed)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Filter ${GENERATED_REGISTRY_ORDER.length} components...`}
            className="h-[38px] w-full rounded-[12px] bg-[var(--bg-body)] pl-8 pr-3 text-[12px] text-[var(--text-primary)] placeholder-[var(--text-dimmed)] ring-1 ring-[var(--inset-border)] outline-none focus:ring-[var(--border-primary)]"
          />
        </div>
      </div>

      {/* Scrollable Navigation List */}
      <div className="flex-1 space-y-5 overflow-y-auto px-2.5 pb-6 text-[13.5px]">
        {!query && filterCat === 'all' && (
          <div>
            <div className="px-2.5 pb-1.5 pt-1 text-[12.5px] font-medium text-[var(--text-muted)]">Get Started</div>
            <ul className="space-y-0.5">
              {GET_STARTED_LINKS.map((item) => {
                const active = pathname === item.href || (item.slug === 'introduction' && pathname === '/docs');
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex min-h-[34px] items-center rounded-[10px] px-2.5 py-1.5 transition ${
                        active
                          ? 'bg-[var(--bg-body)] font-medium text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] hover:bg-white/[0.03]'
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
              <li>
                <Link
                  href="/templates"
                  onClick={() => setMobileOpen(false)}
                  className={`flex min-h-[34px] items-center justify-between rounded-[10px] px-2.5 py-1.5 transition ${
                    pathname.startsWith('/templates')
                      ? 'bg-[var(--bg-body)] font-medium text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-white/[0.03]'
                  }`}
                >
                  <span>Websites</span>
                  <span className="rounded-[6px] bg-[var(--surface-ghost)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-primary)]">
                    Free
                  </span>
                </Link>
              </li>
            </ul>
          </div>
        )}

        {filteredByCategory.map(({ cat, items }) => (
          <div key={cat.slug}>
            <div className="px-2.5 pb-1.5 pt-1 text-[12.5px] font-medium text-[var(--text-muted)]">{cat.label}</div>
            <ul className="space-y-0.5">
              {items.map((item) => {
                const href = `/docs/${item.category}/${item.slug}`;
                const active = pathname === href;
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex min-h-[34px] items-center justify-between rounded-[10px] px-2.5 py-1.5 transition ${
                        active
                          ? 'bg-[var(--bg-body)] font-medium text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] hover:bg-white/[0.03]'
                      }`}
                    >
                      <span className="truncate">{item.name}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

        {filteredByCategory.length === 0 && (
          <div className="px-3 py-6 text-center text-[12px] text-[var(--text-muted)]">
            No match for &ldquo;{query}&rdquo;.
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile collapsible selector */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="rb-card flex w-full cursor-pointer items-center justify-between rounded-[14px] px-4 py-2.5 text-[13.5px] font-medium text-[var(--text-primary)]"
        >
          <span>Browse components</span>
          <ChevronDown className={`h-4 w-4 text-[var(--text-muted)] transition ${mobileOpen ? 'rotate-180' : ''}`} />
        </button>
        {mobileOpen && (
          <div className="rb-card mt-2 max-h-[65vh] overflow-hidden">
            {navContent}
          </div>
        )}
      </div>

      {/* Desktop rounded 22px #151517 rail */}
      <aside className="hidden w-[256px] shrink-0 lg:block">
        <div className="rb-card sticky top-[84px] h-[calc(100vh-104px)] overflow-hidden">
          {navContent}
        </div>
      </aside>
    </>
  );
}
