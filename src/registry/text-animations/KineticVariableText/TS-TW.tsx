'use client';

import { useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useRef } from 'react';

export interface KineticVariableTextProps {
  text?: string;
  accentColor?: string;
  radius?: number;
  maxScale?: number;
  weightBoost?: number;
  idlePulse?: boolean;
  className?: string;
}

export function KineticVariableText({
  text = 'Move across the letters',
  accentColor = '#a78bfa',
  radius = 150,
  maxScale = 1.42,
  weightBoost = 850,
  idlePulse = true,
  className = '',
}: KineticVariableTextProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const glyphRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });
  const prefersReduced = useReducedMotion();

  const chars = useMemo(() => Array.from(text), [text]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let rafId = 0;
    const start = performance.now();
    const smoothInfluences = new Float32Array(chars.length);

    const step = (now: number) => {
      const t = (now - start) * 0.001;
      const p = pointerRef.current;
      const count = chars.length;

      for (let i = 0; i < count; i++) {
        const el = glyphRefs.current[i];
        if (!el) continue;

        let target = 0;
        if (p.active && !prefersReduced) {
          const rect = el.getBoundingClientRect();
          const cx = rect.left + rect.width * 0.5;
          const cy = rect.top + rect.height * 0.5;
          const dist = Math.hypot(p.x - cx, p.y - cy);
          const norm = Math.max(0, 1 - dist / Math.max(radius, 30));
          target = norm * norm * (3 - 2 * norm);
        } else if (idlePulse && !prefersReduced) {
          const phase = i * 0.34 - t * 2.1;
          const wave = Math.max(0, Math.sin(phase));
          target = Math.pow(wave, 3.2) * 0.72;
        }

        smoothInfluences[i] += (target - smoothInfluences[i]) * 0.16;
        const inf = smoothInfluences[i];
        const scale = 1 + (maxScale - 1) * inf;
        const yLift = -12 * inf;
        const weight = Math.round(400 + (weightBoost - 400) * inf);
        const padX = inf * 0.065;

        el.style.transform = `translate3d(0, ${yLift.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`;
        el.style.fontWeight = String(weight);
        el.style.fontVariationSettings = `'wght' ${weight}`;
        el.style.paddingLeft = `${padX.toFixed(3)}em`;
        el.style.paddingRight = `${padX.toFixed(3)}em`;
        el.style.color = inf > 0.18 ? `color-mix(in srgb, ${accentColor} ${Math.round(inf * 90)}%, #ffffff)` : '#ffffff';
        el.style.textShadow = inf > 0.2 ? `0 0 ${Math.round(inf * 22)}px ${accentColor}66` : 'none';
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    const handleMove = (e: PointerEvent) => {
      pointerRef.current.x = e.clientX;
      pointerRef.current.y = e.clientY;
      pointerRef.current.active = true;
    };

    const handleLeave = () => {
      pointerRef.current.active = false;
    };

    container.addEventListener('pointermove', handleMove, { passive: true });
    container.addEventListener('pointerleave', handleLeave, { passive: true });
    rafId = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(rafId);
      container.removeEventListener('pointermove', handleMove);
      container.removeEventListener('pointerleave', handleLeave);
    };
  }, [chars.length, radius, maxScale, weightBoost, accentColor, idlePulse, prefersReduced]);

  return (
    <div
      ref={containerRef}
      className={`flex min-h-[140px] w-full cursor-default select-none items-center justify-center px-4 py-8 ${className}`}
      aria-label={text}
    >
      <p
        className="flex flex-wrap items-baseline justify-center text-center font-[family-name:var(--font-display)] text-3xl leading-tight tracking-tight text-white sm:text-5xl"
        aria-hidden="true"
      >
        {chars.map((ch, idx) => (
          <span
            key={`${idx}-${ch}`}
            ref={(el) => {
              glyphRefs.current[idx] = el;
            }}
            className="inline-block origin-bottom will-change-transform"
          >
            {ch === ' ' ? '\u00A0' : ch}
          </span>
        ))}
      </p>
    </div>
  );
}

export default KineticVariableText;
