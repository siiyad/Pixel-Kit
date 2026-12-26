'use client';

import type { SectionProps } from './Navbar';

const PARTNERS = ['NORTHSTAR', 'KILN OS', 'STRATA', 'VECTOR GRID', 'HELIOS'];

export function LogoStrip({ xray = false, selectedId = null, onSelectSection = () => {} }: SectionProps) {
  const secId = 'logos';
  const label = 'LogoStrip';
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
      id="pk-sec-logos"
      onClick={pick}
      className={`relative w-full border-y px-5 py-10 sm:px-6 ${ring}`}
      style={{ backgroundColor: '#09090b', borderColor: 'rgba(255,255,255,0.10)' }}
    >
      {badge}
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6">
        <p className="font-mono text-[11px]" style={{ color: '#a1a1aa' }}>
          Built for teams shipping static-first developer software
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
          {PARTNERS.map((partner) => (
            <span
              key={partner}
              className="flex items-center gap-2 font-mono text-xs font-semibold tracking-wider opacity-75"
              style={{ color: '#fafafa' }}
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <rect x="2" y="2" width="12" height="12" rx="3" stroke="#38bdf8" strokeWidth="1.4" />
                <circle cx="8" cy="8" r="2" fill="#e4e4e7" />
              </svg>
              {partner}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
