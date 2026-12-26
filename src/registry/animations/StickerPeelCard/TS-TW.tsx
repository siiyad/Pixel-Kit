'use client';

import { useReducedMotion } from 'motion/react';
import { useState } from 'react';

export interface StickerPeelCardProps {
  title?: string;
  subtitle?: string;
  accentColor?: string;
  peelAmount?: number;
  sheenIntensity?: number;
  className?: string;
}

export function StickerPeelCard({
  title = 'LIMITED EDITION',
  subtitle = 'Hover or click to peel surface back',
  accentColor = '#8b5cf6',
  peelAmount = 104,
  sheenIntensity = 0.55,
  className = '',
}: StickerPeelCardProps) {
  const [peeled, setPeeled] = useState(false);
  const [hovered, setHovered] = useState(false);
  const prefersReduced = useReducedMotion();

  const curlPx = peeled ? peelAmount : hovered ? Math.round(peelAmount * 0.82) : 28;
  const clipPoly = `polygon(0 0, calc(100% - ${curlPx}px) 0, 100% ${curlPx}px, 100% 100%, 0 100%)`;
  const transition = prefersReduced
    ? 'none'
    : 'clip-path 420ms cubic-bezier(0.22, 1, 0.36, 1), width 420ms cubic-bezier(0.22, 1, 0.36, 1), height 420ms cubic-bezier(0.22, 1, 0.36, 1)';

  return (
    <div
      className={`relative h-[220px] w-full max-w-[360px] cursor-pointer select-none ${className}`}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onClick={() => setPeeled((p) => !p)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setPeeled((p) => !p);
        }
      }}
      aria-label={`${title}. ${subtitle}`}
    >
      {/* Revealed backing layer beneath sticker */}
      <div className="absolute inset-0 flex flex-col justify-between rounded-3xl border border-white/15 bg-[#0a0618] p-6">
        <div className="text-right font-mono text-[11px] uppercase tracking-widest text-[#c4b5fd]">
          Adhesive Back
        </div>
        <div className="flex items-center gap-2 text-xs text-[#a19cb8]">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: accentColor }} />
          <span>{peeled ? 'Locked open — click to reseal' : 'Underneath surface revealed'}</span>
        </div>
      </div>

      {/* Peeling sticker face */}
      <div
        style={{ clipPath: clipPoly, transition }}
        className="absolute inset-0 flex flex-col justify-between rounded-3xl border border-white/20 bg-gradient-to-br from-[#1e143c] via-[#120b26] to-[#0a0616] p-7 shadow-[0_22px_54px_rgba(0,0,0,0.48)]"
      >
        <div
          className="pointer-events-none absolute inset-0 rounded-3xl"
          style={{
            background: `linear-gradient(125deg, ${accentColor}38 0%, transparent 45%, rgba(255,255,255,${sheenIntensity * 0.28}) 100%)`,
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center justify-between">
          <span
            className="rounded-full px-3 py-1 font-mono text-[11px] font-semibold text-white"
            style={{ backgroundColor: `${accentColor}44`, border: `1px solid ${accentColor}88` }}
          >
            {peeled ? 'PEELED' : 'PEEL'}
          </span>
        </div>

        <div className="relative z-10 space-y-1.5">
          <h3 className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-tight text-white">
            {title}
          </h3>
          <p className="text-xs text-[#c4b5fd]">{subtitle}</p>
        </div>
      </div>

      {/* Curled folded triangle flap */}
      <div
        style={{ width: `${curlPx}px`, height: `${curlPx}px`, transition }}
        className="pointer-events-none absolute right-0 top-0 overflow-hidden"
        aria-hidden="true"
      >
        <div
          style={{
            opacity: Math.min(1, sheenIntensity + 0.2),
            background: `linear-gradient(225deg, rgba(255,255,255,0.92) 0%, ${accentColor} 56%, #1e133a 100%)`,
            clipPath: 'polygon(0 0, 100% 100%, 0 100%)',
          }}
          className="h-full w-full rounded-bl-xl shadow-[-10px_12px_28px_rgba(0,0,0,0.65)]"
        />
      </div>
    </div>
  );
}

export default StickerPeelCard;
