'use client';

import { Zap } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';
import { useEffect, useId, useMemo, useRef } from 'react';

export interface ElectricBorderWrapperProps {
  color?: string;
  chaos?: number;
  speed?: number;
  thickness?: number;
  radius?: number;
  glow?: number;
  children?: ReactNode;
  className?: string;
}

export function ElectricBorderWrapper({
  color = '#a78bfa',
  chaos = 1.0,
  speed = 1.0,
  thickness = 2,
  radius = 24,
  glow = 0.85,
  children,
  className = '',
}: ElectricBorderWrapperProps) {
  const rawId = useId();
  const filterId = useMemo(() => `pk-elec-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`, [rawId]);
  const turbRef = useRef<SVGFETurbulenceElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const turb = turbRef.current;
    if (!turb || prefersReduced) return;

    let rafId = 0;
    const start = performance.now();
    let lastUpdate = 0;

    const step = (now: number) => {
      if (now - lastUpdate >= 65) {
        lastUpdate = now;
        const t = (now - start) * 0.001 * speed;
        const fx = 0.02 + Math.sin(t * 2.1) * 0.007;
        const fy = 0.03 + Math.cos(t * 1.7) * 0.009;
        turb.setAttribute('baseFrequency', `${fx.toFixed(4)} ${fy.toFixed(4)}`);
        turb.setAttribute('seed', String(Math.floor(t * 8) % 100));
      }
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [speed, prefersReduced]);

  return (
    <div
      className={`relative inline-flex w-full max-w-[380px] p-1 ${className}`}
      style={{ borderRadius: `${radius}px` }}
    >
      <svg className="pointer-events-none absolute h-0 w-0 overflow-hidden" aria-hidden="true">
        <defs>
          <filter id={filterId} x="-12%" y="-12%" width="124%" height="124%">
            <feTurbulence
              ref={turbRef}
              type="fractalNoise"
              baseFrequency="0.022 0.035"
              numOctaves="2"
              seed="1"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={String(Math.round(8 * chaos))}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Outer plasma arc bloom */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          borderRadius: `${radius}px`,
          border: `${Math.max(1, thickness + 1)}px solid ${color}`,
          filter: prefersReduced ? `blur(${Math.round(6 * glow)}px)` : `url(#${filterId}) blur(${Math.round(5 * glow)}px)`,
          opacity: Math.min(0.95, 0.55 * glow),
        }}
        aria-hidden="true"
      />

      {/* Crisp turbulent core arc */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          borderRadius: `${radius}px`,
          border: `${thickness}px solid ${color}`,
          filter: prefersReduced ? 'none' : `url(#${filterId})`,
        }}
        aria-hidden="true"
      />

      {/* Inner surface */}
      <div
        className="relative z-10 w-full overflow-hidden border border-white/10 bg-[#0b0718]/92 p-7 text-left shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-md"
        style={{ borderRadius: `${Math.max(4, radius - 2)}px` }}
      >
        {children ?? (
          <div className="space-y-4">
            <div
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06]"
              style={{ color }}
            >
              <Zap className="h-5 w-5" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-white">
                High-Voltage Surface
              </h3>
              <p className="text-sm leading-relaxed text-[#a19cb8]">
                Live SVG turbulence displacement traces ionized plasma arcs around any rounded card container.
              </p>
            </div>
            <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs text-[#a19cb8]">
              <span>Arc Displacement</span>
              <span className="font-mono" style={{ color }}>
                {Math.round(8 * chaos)}px
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ElectricBorderWrapper;
