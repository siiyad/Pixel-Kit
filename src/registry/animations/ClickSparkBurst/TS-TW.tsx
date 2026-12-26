'use client';

import { useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';
import { useEffect, useRef } from 'react';

export interface ClickSparkBurstProps {
  sparkColor?: string;
  sparkCount?: number;
  sparkRadius?: number;
  sparkSize?: number;
  duration?: number;
  easing?: 'ease-out' | 'cubic' | 'linear';
  children?: ReactNode;
  className?: string;
}

interface Spark {
  x: number;
  y: number;
  angle: number;
  bornAt: number;
  speedMul: number;
}

export function ClickSparkBurst({
  sparkColor = '#a78bfa',
  sparkCount = 12,
  sparkRadius = 56,
  sparkSize = 14,
  duration = 520,
  easing = 'ease-out',
  children,
  className = '',
}: ClickSparkBurstProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = Math.max(container.clientWidth, 1);
    let height = Math.max(container.clientHeight, 1);

    const resize = () => {
      width = Math.max(container.clientWidth, 1);
      height = Math.max(container.clientHeight, 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let sparks: Spark[] = [];

    const spawnBurst = (cx: number, cy: number, now: number) => {
      if (prefersReduced) return;
      const count = Math.max(4, Math.round(sparkCount));
      for (let i = 0; i < count; i++) {
        sparks.push({
          x: cx,
          y: cy,
          angle: (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14,
          bornAt: now,
          speedMul: 0.78 + Math.random() * 0.36,
        });
      }
    };

    const handleDown = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      spawnBurst(e.clientX - rect.left, e.clientY - rect.top, performance.now());
    };

    container.addEventListener('pointerdown', handleDown, { passive: true });

    let rafId = 0;
    let nextCue = performance.now() + 300;

    const easeFn = (t: number) => {
      if (easing === 'linear') return t;
      if (easing === 'cubic') return 1 - Math.pow(1 - t, 3);
      return 1 - Math.pow(1 - t, 4);
    };

    const frame = (now: number) => {
      if (!prefersReduced && now >= nextCue && sparks.length === 0) {
        spawnBurst(width * 0.5, height * 0.5, now);
        nextCue = now + 2400;
      }

      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = 'round';

      sparks = sparks.filter((s) => {
        const elapsed = now - s.bornAt;
        if (elapsed >= duration) return false;
        const p = elapsed / Math.max(duration, 100);
        const eased = easeFn(p);
        const dist = eased * sparkRadius * s.speedMul;
        const len = Math.max(1.5, sparkSize * (1 - p));
        const x1 = s.x + Math.cos(s.angle) * dist;
        const y1 = s.y + Math.sin(s.angle) * dist;
        const x2 = s.x + Math.cos(s.angle) * (dist + len);
        const y2 = s.y + Math.sin(s.angle) * (dist + len);

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = sparkColor;
        ctx.globalAlpha = Math.max(0, 1 - p * p);
        ctx.lineWidth = Math.max(1.2, 2.8 * (1 - p * 0.7));
        ctx.stroke();
        return true;
      });

      ctx.globalAlpha = 1;
      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(frame);
      }
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      container.removeEventListener('pointerdown', handleDown);
    };
  }, [sparkColor, sparkCount, sparkRadius, sparkSize, duration, easing, prefersReduced]);

  return (
    <div
      ref={containerRef}
      className={`relative flex h-full w-full cursor-pointer items-center justify-center overflow-hidden bg-[#060010]/70 select-none ${className}`}
    >
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-20 h-full w-full" aria-hidden="true" />
      <div className="relative z-10 flex items-center justify-center">
        {children ?? (
          <div className="rounded-2xl border border-white/12 bg-white/[0.04] px-8 py-6 text-center backdrop-blur-md">
            <p className="font-[family-name:var(--font-display)] text-lg font-semibold text-white">
              Click anywhere inside this surface
            </p>
            <p className="mt-1 text-xs text-[#a19cb8]">
              Radial canvas sparks detonate at exact pointer coordinates
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ClickSparkBurst;
