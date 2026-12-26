'use client';

import { useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';

export interface GradientBeamTextProps {
  text?: string;
  baseColor?: string;
  beamColor?: string;
  accentColor?: string;
  angle?: number;
  speed?: number;
  beamWidth?: number;
  className?: string;
}

export function GradientBeamText({
  text = 'Optical Chrome Precision',
  baseColor = '#645c82',
  beamColor = '#ffffff',
  accentColor = '#a78bfa',
  angle = 112,
  speed = 1.0,
  beamWidth = 22,
  className = '',
}: GradientBeamTextProps) {
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const el = spanRef.current;
    if (!el || prefersReduced) return;

    let rafId = 0;
    const start = performance.now();

    const step = (now: number) => {
      const elapsed = (now - start) * 0.001 * speed;
      const cycle = (elapsed * 0.36) % 1;
      const pos = -40 + cycle * 180;
      el.style.backgroundImage = `linear-gradient(${angle}deg, ${baseColor} 0%, ${baseColor} ${Math.max(0, pos - beamWidth)}%, ${accentColor} ${pos - beamWidth * 0.45}%, ${beamColor} ${pos}%, ${accentColor} ${pos + beamWidth * 0.45}%, ${baseColor} ${Math.min(100, pos + beamWidth)}%, ${baseColor} 100%)`;
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [baseColor, beamColor, accentColor, angle, speed, beamWidth, prefersReduced]);

  return (
    <div className={`flex min-h-[120px] w-full items-center justify-center px-4 py-6 ${className}`}>
      <span
        ref={spanRef}
        className="inline-block bg-clip-text text-center font-[family-name:var(--font-display)] text-4xl font-extrabold leading-tight tracking-[-0.03em] text-transparent sm:text-6xl"
        style={{
          backgroundImage: `linear-gradient(${angle}deg, ${baseColor} 0%, ${accentColor} 45%, ${beamColor} 50%, ${accentColor} 55%, ${baseColor} 100%)`,
          WebkitBackgroundClip: 'text',
        }}
      >
        {text}
      </span>
    </div>
  );
}

export default GradientBeamText;
