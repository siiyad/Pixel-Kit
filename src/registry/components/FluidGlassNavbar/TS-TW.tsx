'use client';

import { motion } from 'motion/react';
import { useId, useState } from 'react';

export interface FluidGlassNavbarProps {
  brand?: string;
  accentColor?: string;
  blurAmount?: number;
  showCta?: boolean;
  ctaLabel?: string;
  className?: string;
}

const LINKS = ['Overview', 'Shaders', 'Motion', 'Docs'];

export function FluidGlassNavbar({
  brand = 'pixel-kit',
  accentColor = '#8b5cf6',
  blurAmount = 20,
  showCta = true,
  ctaLabel = 'Get Started',
  className = '',
}: FluidGlassNavbarProps) {
  const [active, setActive] = useState(0);
  const id = useId();

  return (
    <div className={`flex w-full items-center justify-center px-4 py-8 ${className}`}>
      <nav
        aria-label="Primary navigation"
        style={{ backdropFilter: `blur(${blurAmount}px)`, WebkitBackdropFilter: `blur(${blurAmount}px)` }}
        className="relative flex flex-wrap items-center justify-between gap-3 rounded-full border border-white/15 bg-[#0e0a1d]/75 px-3 py-2 shadow-[0_20px_54px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.16)]"
      >
        <div
          className="pointer-events-none absolute inset-x-8 top-0 h-px opacity-80"
          style={{ background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)` }}
          aria-hidden="true"
        />

        <span className="inline-flex items-center gap-2 pl-2.5 pr-1 font-[family-name:var(--font-display)] text-sm font-bold tracking-tight text-white">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: accentColor, boxShadow: `0 0 12px ${accentColor}` }} />
          {brand}
        </span>

        <div className="flex items-center gap-1" role="tablist">
          {LINKS.map((label, idx) => {
            const isActive = active === idx;
            return (
              <button
                key={label}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActive(idx)}
                onPointerEnter={() => setActive(idx)}
                className={`relative cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  isActive ? 'text-white' : 'text-[#a19cb8] hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId={`pk-glass-pill-${id}`}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full border border-white/15"
                    style={{ backgroundColor: `${accentColor}40` }}
                  />
                )}
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>

        {showCta && (
          <button
            type="button"
            onClick={() => setActive(3)}
            style={{ backgroundColor: accentColor }}
            className="cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold text-white shadow-[0_6px_20px_rgba(139,92,246,0.35)] transition hover:opacity-92"
          >
            {ctaLabel}
          </button>
        )}
      </nav>
    </div>
  );
}

export default FluidGlassNavbar;
