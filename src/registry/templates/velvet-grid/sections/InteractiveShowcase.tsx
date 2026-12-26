'use client';

import { motion } from 'motion/react';
import { useState } from 'react';
import type { SectionProps } from './Navbar';

const MODES = [
  {
    id: 'cli',
    label: 'CLI Pipeline',
    headline: 'Generate, compile, and verify automatically',
    body: 'Every pull request includes Playwright motion-diff captures and responsive overflow assertions before review.',
    snippet: 'npm run bot:site -- --name "velvet-grid" --style "Monochrome DevTools SaaS"',
  },
  {
    id: 'xray',
    label: 'X-Ray Copy',
    headline: 'Inspect and lift any individual section',
    body: 'Switch X-Ray mode on in the template preview to copy clean standalone TSX for the exact band you need.',
    snippet: 'npx shadcn@latest add @pixel-kit/VelvetAurora-TS-TW',
  },
  {
    id: 'edge',
    label: 'Static Export',
    headline: 'Zero runtime dependencies on Cloudflare Pages',
    body: 'Ship pure HTML, CSS, and tree-shaken JavaScript with predictable global caching.',
    snippet: 'npm run build && wrangler pages deploy out',
  },
];

export function InteractiveShowcase({ xray = false, selectedId = null, onSelectSection = () => {} }: SectionProps) {
  const secId = 'showcase';
  const label = 'InteractiveShowcase';
  const [active, setActive] = useState(MODES[0].id);
  const current = MODES.find((m) => m.id === active) ?? MODES[0];
  const ring = xray
    ? `cursor-pointer transition ring-2 ring-inset ${selectedId === secId ? 'ring-white/80' : 'ring-white/20 hover:ring-white/55'}`
    : '';
  const badge = xray ? (
    <span className="pointer-events-none absolute left-4 top-3 z-40 rounded-full bg-white px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#09090b] shadow">
      {label} ({secId})
    </span>
  ) : null;
  const pick = () => { if (xray) onSelectSection(secId); };

  return (
    <section
      id="pk-sec-showcase"
      onClick={pick}
      className={`relative w-full px-5 py-20 sm:px-6 sm:py-24 ${ring}`}
      style={{ backgroundColor: '#111114' }}
    >
      {badge}
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center">
        <div className="space-y-6">
          <div className="inline-flex flex-wrap gap-1 rounded-full border p-1" style={{ borderColor: 'rgba(255,255,255,0.10)', backgroundColor: '#09090b' }}>
            {MODES.map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActive(mode.id);
                }}
                className="relative cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition"
                style={{ color: active === mode.id ? '#09090b' : '#a1a1aa' }}
              >
                {active === mode.id && (
                  <motion.span
                    layoutId="tpl-showcase-pill"
                    className="absolute inset-0 rounded-full"
                    style={{ backgroundColor: '#e4e4e7' }}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{mode.label}</span>
              </button>
            ))}
          </div>

          <div className="space-y-3">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight sm:text-3xl" style={{ color: '#fafafa' }}>
              {current.headline}
            </h2>
            <p className="text-sm leading-relaxed sm:text-base" style={{ color: '#a1a1aa' }}>
              {current.body}
            </p>
          </div>
        </div>

        <div
          className="min-w-0 overflow-hidden rounded-3xl border p-5 sm:p-6"
          style={{ backgroundColor: '#09090b', borderColor: 'rgba(255,255,255,0.10)' }}
        >
          <div className="mb-4 flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
            <span className="ml-2 truncate font-mono text-[11px]" style={{ color: '#a1a1aa' }}>
              {current.id}.terminal
            </span>
          </div>
          <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-2xl border p-4 font-mono text-xs leading-relaxed" style={{ borderColor: 'rgba(255,255,255,0.10)', backgroundColor: '#111114', color: '#fafafa' }}>
            <code>$ {current.snippet}</code>
          </pre>
          <svg viewBox="0 0 360 72" className="mt-5 h-16 w-full" aria-hidden="true">
            <rect x="4" y="14" width="96" height="44" rx="10" fill="#18181c" stroke="rgba(255,255,255,0.10)" />
            <rect x="132" y="14" width="96" height="44" rx="10" fill="#18181c" stroke="#e4e4e7" strokeOpacity="0.6" />
            <rect x="260" y="14" width="96" height="44" rx="10" fill="#18181c" stroke="#38bdf8" strokeOpacity="0.6" />
            <line x1="100" y1="36" x2="132" y2="36" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="4 4" />
            <line x1="228" y1="36" x2="260" y2="36" stroke="#e4e4e7" strokeWidth="1.5" strokeDasharray="4 4" />
            <text x="52" y="40" textAnchor="middle" fill="#fafafa" fontSize="10" fontFamily="monospace">BUILD</text>
            <text x="180" y="40" textAnchor="middle" fill="#fafafa" fontSize="10" fontFamily="monospace">VERIFY</text>
            <text x="308" y="40" textAnchor="middle" fill="#fafafa" fontSize="10" fontFamily="monospace">DEPLOY</text>
          </svg>
        </div>
      </div>
    </section>
  );
}
