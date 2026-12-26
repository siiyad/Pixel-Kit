'use client';

import { useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useRef } from 'react';

export interface GlitchMatrixTextProps {
  text?: string;
  mode?: 'idle' | 'hover' | 'burst';
  primaryColor?: string;
  secondaryColor?: string;
  intensity?: number;
  speed?: number;
  className?: string;
}

export function GlitchMatrixText({
  text = 'SIGNAL INTERFERENCE',
  mode = 'idle',
  primaryColor = '#38bdf8',
  secondaryColor = '#f472b6',
  intensity = 1.0,
  speed = 1.0,
  className = '',
}: GlitchMatrixTextProps) {
  const layerARef = useRef<HTMLSpanElement | null>(null);
  const layerBRef = useRef<HTMLSpanElement | null>(null);
  const baseRef = useRef<HTMLSpanElement | null>(null);
  const hoveredRef = useRef(false);
  const burstUntilRef = useRef(0);
  const prefersReduced = useReducedMotion();

  const triggerBurst = useCallback(() => {
    burstUntilRef.current = performance.now() + 950;
  }, []);

  useEffect(() => {
    if (mode === 'burst') {
      triggerBurst();
    }
  }, [mode, triggerBurst]);

  useEffect(() => {
    let rafId = 0;
    let lastSliceAt = 0;

    const resetLayers = () => {
      if (layerARef.current) {
        layerARef.current.style.opacity = '0';
        layerARef.current.style.transform = 'translate3d(0,0,0)';
      }
      if (layerBRef.current) {
        layerBRef.current.style.opacity = '0';
        layerBRef.current.style.transform = 'translate3d(0,0,0)';
      }
      if (baseRef.current) {
        baseRef.current.style.transform = 'translate3d(0,0,0)';
      }
    };

    const tick = (now: number) => {
      if (prefersReduced) {
        resetLayers();
        return;
      }

      const interval = Math.max(45, 110 / Math.max(speed, 0.3));
      const bursting = now < burstUntilRef.current;
      const idleActive = mode === 'idle' && Math.sin(now * 0.0022 * speed) > -0.15;
      const hoverActive = mode === 'hover' && hoveredRef.current;
      const shouldGlitch = bursting || idleActive || hoverActive;

      if (!shouldGlitch) {
        resetLayers();
      } else if (now - lastSliceAt >= interval) {
        lastSliceAt = now;
        const amp = intensity * (bursting ? 1.45 : 1.0);
        const topA = Math.floor(Math.random() * 64);
        const bottomA = Math.max(5, 100 - topA - Math.floor(14 + Math.random() * 28));
        const topB = Math.floor(Math.random() * 72);
        const bottomB = Math.max(5, 100 - topB - Math.floor(12 + Math.random() * 24));
        const shiftA = (Math.random() * 14 - 7) * amp;
        const shiftB = (Math.random() * 14 - 7) * amp;
        const jitterX = (Math.random() * 4 - 2) * amp;

        if (layerARef.current) {
          layerARef.current.style.opacity = String(Math.min(0.95, 0.65 * amp));
          layerARef.current.style.clipPath = `inset(${topA}% 0 ${bottomA}% 0)`;
          layerARef.current.style.transform = `translate3d(${shiftA.toFixed(1)}px, ${(Math.random() * 2 - 1).toFixed(1)}px, 0)`;
        }
        if (layerBRef.current) {
          layerBRef.current.style.opacity = String(Math.min(0.95, 0.65 * amp));
          layerBRef.current.style.clipPath = `inset(${topB}% 0 ${bottomB}% 0)`;
          layerBRef.current.style.transform = `translate3d(${shiftB.toFixed(1)}px, ${(Math.random() * 2 - 1).toFixed(1)}px, 0)`;
        }
        if (baseRef.current) {
          baseRef.current.style.transform = `translate3d(${jitterX.toFixed(1)}px, 0, 0)`;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [mode, intensity, speed, prefersReduced]);

  return (
    <button
      type="button"
      onPointerEnter={() => {
        hoveredRef.current = true;
        if (mode === 'hover') triggerBurst();
      }}
      onPointerLeave={() => {
        hoveredRef.current = false;
      }}
      onClick={triggerBurst}
      aria-label={text}
      className={`group relative inline-grid cursor-pointer select-none place-items-center bg-transparent px-4 py-3 text-center font-[family-name:var(--font-display)] text-3xl font-extrabold uppercase tracking-[0.06em] text-white sm:text-5xl ${className}`}
    >
      <span
        ref={baseRef}
        className="col-start-1 row-start-1 will-change-transform"
        aria-hidden="true"
      >
        {text}
      </span>
      <span
        ref={layerARef}
        className="pointer-events-none col-start-1 row-start-1 opacity-0 will-change-transform"
        style={{ color: primaryColor, mixBlendMode: 'screen' }}
        aria-hidden="true"
      >
        {text}
      </span>
      <span
        ref={layerBRef}
        className="pointer-events-none col-start-1 row-start-1 opacity-0 will-change-transform"
        style={{ color: secondaryColor, mixBlendMode: 'screen' }}
        aria-hidden="true"
      >
        {text}
      </span>
    </button>
  );
}

export default GlitchMatrixText;
