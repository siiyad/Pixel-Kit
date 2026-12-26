'use client';

import { ArrowLeftRight } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export interface PixelDissolveTransitionProps {
  gridSize?: number;
  pixelColor?: string;
  secondaryColor?: string;
  duration?: number;
  autoCycle?: boolean;
  className?: string;
}

export function PixelDissolveTransition({
  gridSize = 8,
  pixelColor = '#8b5cf6',
  secondaryColor = '#38bdf8',
  duration = 650,
  autoCycle = true,
  className = '',
}: PixelDissolveTransitionProps) {
  const [activeState, setActiveState] = useState<0 | 1>(0);
  const [busy, setBusy] = useState(false);
  const blockRefs = useRef<(HTMLDivElement | null)[]>([]);
  const prefersReduced = useReducedMotion();

  const size = Math.max(4, Math.min(14, Math.round(gridSize)));
  const total = size * size;

  const order = useMemo(() => {
    return Array.from({ length: total }, (_, i) => ({
      i,
      k: Math.sin(i * 127.1 + 311.7) * 43758.5453 - Math.floor(Math.sin(i * 127.1 + 311.7) * 43758.5453),
    }))
      .sort((a, b) => a.k - b.k)
      .map((x) => x.i);
  }, [total]);

  const triggerSwap = useCallback(() => {
    if (busy) return;
    if (prefersReduced) {
      setActiveState((s) => (s === 0 ? 1 : 0));
      return;
    }

    setBusy(true);
    const half = duration * 0.5;
    order.forEach((cellIdx, step) => {
      const el = blockRefs.current[cellIdx];
      if (!el) return;
      const delay = (step / total) * half;
      el.style.transition = `opacity 160ms ease ${delay.toFixed(0)}ms, transform 180ms ease ${delay.toFixed(0)}ms`;
      el.style.opacity = '1';
      el.style.transform = 'scale(1)';
    });

    window.setTimeout(() => {
      setActiveState((s) => (s === 0 ? 1 : 0));
      order.forEach((cellIdx, step) => {
        const el = blockRefs.current[cellIdx];
        if (!el) return;
        const delay = (step / total) * half;
        el.style.transition = `opacity 180ms ease ${delay.toFixed(0)}ms, transform 200ms ease ${delay.toFixed(0)}ms`;
        el.style.opacity = '0';
        el.style.transform = 'scale(0.65)';
      });
    }, half + 120);

    window.setTimeout(() => {
      setBusy(false);
    }, duration + 260);
  }, [busy, duration, order, prefersReduced, total]);

  useEffect(() => {
    if (!autoCycle) return;
    const id = window.setInterval(() => {
      triggerSwap();
    }, 2800);
    return () => window.clearInterval(id);
  }, [autoCycle, triggerSwap]);

  return (
    <div className={`w-full max-w-[400px] space-y-4 ${className}`}>
      <div
        onClick={triggerSwap}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            triggerSwap();
          }
        }}
        aria-label="Swap state with pixel dissolve transition"
        className="relative h-[240px] w-full cursor-pointer overflow-hidden rounded-3xl border border-white/14 bg-[#0b0718]"
      >
        {activeState === 0 ? (
          <div className="flex h-full w-full flex-col justify-between p-6" style={{ background: `radial-gradient(circle at 80% 20%, ${pixelColor}55, #090514 68%)` }}>
            <svg viewBox="0 0 120 40" className="h-9 w-28" aria-hidden="true">
              <polygon points="18,34 36,6 54,34" fill="none" stroke={pixelColor} strokeWidth="2.5" />
              <circle cx="84" cy="20" r="12" fill="none" stroke="#e4ddff" strokeWidth="1.5" strokeDasharray="3 3" />
            </svg>
            <div>
              <p className="font-mono text-xs text-[#c4b5fd]">STATE A</p>
              <h3 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-white">
                Spectral Prism
              </h3>
              <p className="mt-1 text-xs text-[#a19cb8]">Click surface to dissolve into State B</p>
            </div>
          </div>
        ) : (
          <div className="flex h-full w-full flex-col justify-between p-6" style={{ background: `radial-gradient(circle at 20% 80%, ${secondaryColor}55, #070a18 68%)` }}>
            <svg viewBox="0 0 120 40" className="h-9 w-28" aria-hidden="true">
              <path d="M4,24 Q24,6 44,24 T84,24 T116,18" fill="none" stroke={secondaryColor} strokeWidth="2.5" strokeLinecap="round" />
              <path d="M4,32 Q24,14 44,32 T84,32 T116,26" fill="none" stroke="#e4ddff" strokeWidth="1.5" opacity="0.6" strokeLinecap="round" />
            </svg>
            <div>
              <p className="font-mono text-xs" style={{ color: secondaryColor }}>STATE B</p>
              <h3 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-white">
                Harmonic Horizon
              </h3>
              <p className="mt-1 text-xs text-[#a19cb8]">Randomized pixel block dissolve completed</p>
            </div>
          </div>
        )}

        {/* Randomized pixel dissolve overlay grid */}
        <div
          className="pointer-events-none absolute inset-0 grid"
          style={{ gridTemplateColumns: `repeat(${size}, 1fr)`, gridTemplateRows: `repeat(${size}, 1fr)` }}
          aria-hidden="true"
        >
          {Array.from({ length: total }, (_, idx) => (
            <div
              key={`${size}-${idx}`}
              ref={(el) => {
                blockRefs.current[idx] = el;
              }}
              style={{
                opacity: 0,
                transform: 'scale(0.65)',
                backgroundColor: idx % 2 === 0 ? pixelColor : secondaryColor,
              }}
            />
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={triggerSwap}
        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-white/14 bg-white/[0.05] px-4 py-2 text-xs font-medium text-white transition hover:bg-white/[0.1]"
      >
        <ArrowLeftRight className="h-3.5 w-3.5" />
        Dissolve Swap
      </button>
    </div>
  );
}

export default PixelDissolveTransition;
