'use client';

import { useReducedMotion } from 'motion/react';
import { useEffect, useId, useMemo, useRef } from 'react';

export interface CurvedLoopMarqueeProps {
  text?: string;
  curvature?: number;
  speed?: number;
  direction?: 'left' | 'right';
  accentColor?: string;
  interactive?: boolean;
  className?: string;
}

export function CurvedLoopMarquee({
  text = 'DESIGNED IN MOTION  ✦  PIXEL-KIT REGISTRY  ✦  ',
  curvature = 95,
  speed = 1.0,
  direction = 'left',
  accentColor = '#a78bfa',
  interactive = true,
  className = '',
}: CurvedLoopMarqueeProps) {
  const rawId = useId();
  const pathId = useMemo(() => `pk-curve-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`, [rawId]);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const textPathRef = useRef<SVGTextPathElement | null>(null);
  const measureRef = useRef<SVGTextElement | null>(null);
  const prefersReduced = useReducedMotion();

  const repeated = useMemo(() => {
    const clean = text.trim() ? `${text.trim()} \u00A0` : 'PIXEL-KIT \u00A0';
    return clean.repeat(10);
  }, [text]);

  useEffect(() => {
    const svg = svgRef.current;
    const textPath = textPathRef.current;
    const measureEl = measureRef.current;
    if (!svg || !textPath || !measureEl) return;

    let loopLen = Math.max(measureEl.getComputedTextLength() || 600, 120);
    let offset = -loopLen * 0.5;
    let dragVel = 0;
    let isDragging = false;
    let lastX = 0;

    const handleResize = () => {
      loopLen = Math.max(measureEl.getComputedTextLength() || 600, 120);
    };

    const handleDown = (e: PointerEvent) => {
      if (!interactive) return;
      isDragging = true;
      lastX = e.clientX;
      dragVel = 0;
      svg.setPointerCapture?.(e.pointerId);
    };

    const handleMove = (e: PointerEvent) => {
      if (!isDragging || !interactive) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      offset += dx * 1.45;
      dragVel = dx * 1.45;
    };

    const handleUp = () => {
      isDragging = false;
    };

    svg.addEventListener('pointerdown', handleDown);
    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerup', handleUp, { passive: true });
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;

      if (!isDragging) {
        dragVel *= 0.92;
        const baseVel = (direction === 'left' ? -1 : 1) * speed * 85;
        if (!prefersReduced) {
          offset += baseVel * dt + dragVel;
        }
      }

      if (offset <= -loopLen) offset += loopLen;
      if (offset >= 0) offset -= loopLen;

      textPath.setAttribute('startOffset', `${offset.toFixed(1)}px`);
      if (!prefersReduced || isDragging || Math.abs(dragVel) > 0.2) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    step(lastTime);

    return () => {
      window.cancelAnimationFrame(rafId);
      svg.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('resize', handleResize);
    };
  }, [repeated, speed, direction, interactive, prefersReduced]);

  const pathD = `M -240,120 Q 500,${120 + curvature} 1240,120`;

  return (
    <div
      className={`relative flex h-full w-full select-none flex-col items-center justify-center overflow-hidden ${className}`}
      aria-label={text}
    >
      <svg
        ref={svgRef}
        viewBox="0 0 1000 240"
        className={`h-[200px] w-full overflow-visible sm:h-[240px] ${interactive ? 'cursor-grab active:cursor-grabbing' : ''}`}
        aria-hidden="true"
      >
        <defs>
          <path id={pathId} d={pathD} fill="none" />
          <linearGradient id={`${pathId}-grad`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.1" />
            <stop offset="50%" stopColor={accentColor} stopOpacity="0.65" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0.1" />
          </linearGradient>
        </defs>

        <text
          ref={measureRef}
          xmlSpace="preserve"
          style={{ visibility: 'hidden', opacity: 0, pointerEvents: 'none' }}
          className="font-[family-name:var(--font-display)] text-[44px] font-bold uppercase tracking-[0.06em]"
        >
          {text.trim() ? `${text.trim()} \u00A0` : 'PIXEL-KIT \u00A0'}
        </text>

        <path d={pathD} fill="none" stroke={`url(#${pathId}-grad)`} strokeWidth="1.5" strokeDasharray="4 6" />

        <text
          fill="#ffffff"
          className="font-[family-name:var(--font-display)] text-[44px] font-bold uppercase tracking-[0.06em]"
        >
          <textPath ref={textPathRef} href={`#${pathId}`} startOffset="0px" xmlSpace="preserve">
            {repeated}
          </textPath>
        </text>
      </svg>
    </div>
  );
}

export default CurvedLoopMarquee;
