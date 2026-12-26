'use client';

import type { SectionProps } from './Navbar';

export function Footer({ xray = false, selectedId = null, onSelectSection = () => {} }: SectionProps) {
  const secId = 'footer';
  const label = 'Footer';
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
    <footer
      id="pk-sec-footer"
      onClick={pick}
      className={`relative w-full border-t px-5 py-10 sm:px-6 ${ring}`}
      style={{ backgroundColor: '#09090b', borderColor: 'rgba(255,255,255,0.10)' }}
    >
      {badge}
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 text-xs" style={{ color: '#a1a1aa' }}>
        <div className="space-y-1">
          <div className="font-semibold" style={{ color: '#fafafa' }}>Velvet Grid</div>
          <div className="font-mono text-[11px]">hello@velvet-grid.example</div>
        </div>
        <div className="font-mono text-[11px]">Monochrome DevTools SaaS · Composed by Pixel-Kit site-bot</div>
      </div>
    </footer>
  );
}
