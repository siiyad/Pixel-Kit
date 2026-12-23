'use client';

import { useEffect, useRef } from 'react';

export interface DotGridProps {
  baseColor?: string;
  activeColor?: string;
  gap?: number;
  dotSize?: number;
  proximity?: number;
  className?: string;
}

export function DotGrid({
  baseColor = '#2c2444',
  activeColor = '#8b5cf6',
  gap = 28,
  dotSize = 2.4,
  proximity = 130,
  className = '',
}: DotGridProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let px = -9999;
    let py = -9999;
    let t = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent?.clientWidth || window.innerWidth;
      height = parent?.clientHeight || 400;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const handleMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      px = e.clientX - rect.left;
      py = e.clientY - rect.top;
    };

    const handleLeave = () => {
      px = -9999;
      py = -9999;
    };

    const render = () => {
      ctx.fillStyle = '#060010';
      ctx.fillRect(0, 0, width, height);

      for (let x = gap / 2; x < width; x += gap) {
        for (let y = gap / 2; y < height; y += gap) {
          const dist = Math.hypot(x - px, y - py);
          const influence = Math.max(0, 1 - dist / proximity);
          const pulse = 0.08 * Math.sin(t + (x + y) * 0.015);
          const r = dotSize + influence * dotSize * 1.45 + pulse;
          ctx.beginPath();
          ctx.arc(x, y, Math.max(0.8, r), 0, Math.PI * 2);
          ctx.fillStyle = influence > 0.08 ? activeColor : baseColor;
          ctx.globalAlpha = influence > 0.08 ? 0.35 + influence * 0.65 : 0.72;
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      t += 0.02;
      rafId = window.requestAnimationFrame(render);
    };

    resize();
    render();
    canvas.addEventListener('pointermove', handleMove);
    canvas.addEventListener('pointerleave', handleLeave);
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    return () => {
      window.cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointermove', handleMove);
      canvas.removeEventListener('pointerleave', handleLeave);
      ro.disconnect();
    };
  }, [baseColor, activeColor, gap, dotSize, proximity]);

  return <canvas ref={canvasRef} className={`block h-full w-full ${className}`} aria-hidden="true" />;
}

export default DotGrid;
