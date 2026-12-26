'use client';

import { ChevronDown, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { CATEGORIES, GET_STARTED_LINKS } from '@/lib/catalog';
import { GENERATED_REGISTRY_ORDER } from '@/generated/registry-index';

export function DocsSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navContent = (
    <div className="space-y-6 text-sm">
      <div>
        <div className="mb-2 px-2.5 text-xs font-semibold text-white">Get Started</div>
        <ul className="space-y-0.5">
          <li>
            <Link
              href="/components"
              onClick={() => setMobileOpen(false)}
              className={`block rounded-lg px-2.5 py-1.5 transition ${
                pathname === '/components'
                  ? 'bg-[#8b5cf6]/18 font-medium text-white'
                  : 'text-[#c4b5fd] hover:bg-white/[0.04] hover:text-white'
              }`}
            >
              Browse All Components
            </Link>
          </li>
          <li>
            <Link
              href="/templates"
              onClick={() => setMobileOpen(false)}
              className={`block rounded-lg px-2.5 py-1.5 transition ${
                pathname.startsWith('/templates')
                  ? 'bg-[#8b5cf6]/18 font-medium text-white'
                  : 'text-[#c4b5fd] hover:bg-white/[0.04] hover:text-white'
              }`}
            >
              Websites Marketplace
            </Link>
          </li>
          {GET_STARTED_LINKS.map((item) => {
            const active = pathname === item.href || (item.slug === 'introduction' && pathname === '/docs');
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`block rounded-lg px-2.5 py-1.5 transition ${
                    active
                      ? 'bg-[#8b5cf6]/18 font-medium text-white'
                      : 'text-[#a19cb8] hover:bg-white/[0.04] hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {CATEGORIES.map((category) => {
        const items = GENERATED_REGISTRY_ORDER.filter((i) => i.category === category.slug);
        return (
          <div key={category.slug}>
            <div className="mb-2 px-2.5 text-xs font-semibold text-white">{category.label}</div>
            <ul className="space-y-0.5">
              {items.map((item) => {
                const href = `/docs/${item.category}/${item.slug}`;
                const active = pathname === href;
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 transition ${
                        active
                          ? 'bg-[#8b5cf6]/18 font-medium text-white'
                          : 'text-[#a19cb8] hover:bg-white/[0.04] hover:text-white'
                      }`}
                    >
                      <span>{item.name}</span>
                      {active ? <ChevronRight className="h-3.5 w-3.5 text-[#a78bfa]" /> : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );

  return (
    <>
      {/* Mobile collapsible selector */}
      <div className="mb-5 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="pk-glass flex w-full cursor-pointer items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium text-white"
        >
          <span>Browse Documentation</span>
          <ChevronDown className={`h-4 w-4 transition ${mobileOpen ? 'rotate-180' : ''}`} />
        </button>
        {mobileOpen && (
          <div className="pk-glass mt-2 max-h-[60vh] overflow-y-auto rounded-2xl p-4">
            {navContent}
          </div>
        )}
      </div>

      {/* Desktop fixed rail */}
      <aside className="hidden w-60 shrink-0 lg:block">
        <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-3 pb-10">
          {navContent}
        </div>
      </aside>
    </>
  );
}
