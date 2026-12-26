'use client';

export interface SectionProps {
  xray?: boolean;
  selectedId?: string | null;
  onSelectSection?: (id: string) => void;
}

export function Navbar({ xray = false, selectedId = null, onSelectSection = () => {} }: SectionProps) {
  const secId = 'navbar';
  const label = 'Navbar';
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
    <header
      id="pk-sec-navbar"
      onClick={pick}
      className={`sticky top-0 z-30 w-full border-b px-4 py-3.5 backdrop-blur-xl sm:px-6 ${ring}`}
      style={{ backgroundColor: '#09090bcc', borderColor: 'rgba(255,255,255,0.10)' }}
    >
      {badge}
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
        <a href="#pk-sec-hero" className="flex items-center gap-2.5 text-sm font-semibold tracking-tight" style={{ color: '#fafafa' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="2" y="2" width="20" height="20" rx="6" fill="#e4e4e7" fillOpacity="0.16" stroke="#e4e4e7" strokeWidth="1.5" />
            <path d="M8 15L12 8L16 15H8Z" stroke="#38bdf8" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
          <span>Velvet Grid</span>
        </a>
        <nav aria-label="Template sections" className="hidden items-center gap-6 text-xs md:flex" style={{ color: '#a1a1aa' }}>
          <a href="#pk-sec-features" className="transition hover:text-white">Features</a>
          <a href="#pk-sec-showcase" className="transition hover:text-white">Architecture</a>
          <a href="#pk-sec-pricing" className="transition hover:text-white">Pricing</a>
        </nav>
        <a
          href="#pk-sec-pricing"
          className="inline-flex shrink-0 items-center rounded-full px-4 py-1.5 text-xs font-semibold transition hover:opacity-90"
          style={{ backgroundColor: '#e4e4e7', color: '#09090b' }}
        >
          Start Building
        </a>
      </div>
    </header>
  );
}
