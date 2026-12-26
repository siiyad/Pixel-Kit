'use client';

import { Sparkles } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { useEffect, useId, useMemo, useRef } from 'react';

export interface CircularOrbitTextProps {
  text?: string;
  radius?: number;
  speed?: number;
  hoverBehavior?: 'slow' | 'boost' | 'reverse';
  accentColor?: string;
  showCenterIcon?: boolean;
  className?: string;
}

export function CircularOrbitText({
  text = 'PIXEL-KIT • CRAFTED IN MOTION • ',
  radius = 84,
  speed = 1.0,
  hoverBehavior = 'reverse',
  accentColor = '#8b5cf6',
  showCenterIcon = true,
  className = '',
}: CircularOrbitTextProps) {
  const rawId = useId();
  const pathId = useMemo(() => `pk-orbit-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`, [rawId]);
  const ringRef = useRef<SVGGElement | null>(null);
  const hoverRef = useRef(false);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const ring = ringRef.current;
    if (!ring || prefersReduced) return;

    let rafId = 0;
    let angle = 0;
    let currentVel = speed * 32;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - last) * 0.001, 0.05);
      last = now;

      let targetVel = speed * 32;
      if (hoverRef.current) {
        if (hoverBehavior === 'slow') targetVel = speed * 7;
        else if (hoverBehavior === 'boost') targetVel = speed * 115;
        else targetVel = -speed * 68;
      }

      currentVel += (targetVel - currentVel) * 0.08;
      angle = (angle + currentVel * dt) % 360;
      ring.setAttribute('transform', `rotate(${angle.toFixed(2)} 120 120)`);
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [speed, hoverBehavior, prefersReduced]);

  const d = `M 120, 120 m -${radius}, 0 a ${radius},${radius} 0 1,1 ${radius * 2},0 a ${radius},${radius} 0 1,1 -${radius * 2},0`;

  return (
    <div
      className={`relative inline-flex select-none items-center justify-center ${className}`}
      onPointerEnter={() => {
        hoverRef.current = true;
      }}
      onPointerLeave={() => {
        hoverRef.current = false;
      }}
      aria-label={text}
    >
      <svg viewBox="0 0 240 240" className="h-[220px] w-[220px] overflow-visible" aria-hidden="true">
        <defs>
          <path id={pathId} d={d} fill="none" />
          <radialGradient id={`${pathId}-glow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.28" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="120" cy="120" r={radius + 18} fill={`url(#${pathId}-glow)`} />
        <circle cx="120" cy="120" r={radius - 14} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />

        <g ref={ringRef}>
          <text
            fill="#f4f2ff"
            className="font-[family-name:var(--font-display)] text-[14px] font-semibold uppercase tracking-[0.21em]"
          >
            <textPath href={`#${pathId}`} startOffset="0%">
              {text}
            </textPath>
          </text>
        </g>
      </svg>

      {showCenterIcon && (
        <div
          className="pointer-events-none absolute flex h-14 w-14 items-center justify-center rounded-full border border-white/15 bg-[#0f0a1d]/90 shadow-[0_8px_32px_rgba(0,0,0,0.5)] backdrop-blur-md"
          style={{ boxShadow: `0 0 28px ${accentColor}33` }}
          aria-hidden="true"
        >
          <Sparkles className="h-5 w-5" style={{ color: accentColor }} />
        </div>
      )}
    </div>
  );
}

export default CircularOrbitText;
