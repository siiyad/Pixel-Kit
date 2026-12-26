'use client';

import { useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';

export interface CursorRibbonTrailProps {
  primaryColor?: string;
  secondaryColor?: string;
  thickness?: number;
  segmentCount?: number;
  smoothing?: number;
  idleOrbit?: boolean;
  className?: string;
}

interface VerletNode {
  x: number;
  y: number;
}

export function CursorRibbonTrail({
  primaryColor = '#8b5cf6',
  secondaryColor = '#38bdf8',
  thickness = 18,
  segmentCount = 26,
  smoothing = 0.24,
  idleOrbit = true,
  className = '',
}: CursorRibbonTrailProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = Math.max(container.clientWidth, 1);
    let height = Math.max(container.clientHeight, 1);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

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

    const count = Math.max(8, Math.min(48, Math.round(segmentCount)));
    const nodes: VerletNode[] = Array.from({ length: count }, () => ({
      x: width * 0.5,
      y: height * 0.5,
    }));

    const pointer = { x: width * 0.5, y: height * 0.5, active: false };

    const handleMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };

    const handleLeave = () => {
      pointer.active = false;
    };

    container.addEventListener('pointermove', handleMove, { passive: true });
    container.addEventListener('pointerleave', handleLeave, { passive: true });

    let rafId = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const t = (now - start) * 0.001;

      if (!pointer.active && idleOrbit && !prefersReduced) {
        pointer.x = width * 0.5 + Math.sin(t * 1.35) * width * 0.3;
        pointer.y = height * 0.5 + Math.sin(t * 2.7) * height * 0.24;
      }

      // Verlet spring chain following pointer
      nodes[0].x += (pointer.x - nodes[0].x) * Math.min(0.65, smoothing * 1.5);
      nodes[0].y += (pointer.y - nodes[0].y) * Math.min(0.65, smoothing * 1.5);

      for (let i = 1; i < nodes.length; i++) {
        nodes[i].x += (nodes[i - 1].x - nodes[i].x) * Math.min(0.75, smoothing * 1.35);
        nodes[i].y += (nodes[i - 1].y - nodes[i].y) * Math.min(0.75, smoothing * 1.35);
      }

      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Draw soft glowing outer sheath + crisp inner velocity-tapered core
      for (let i = 1; i < nodes.length; i++) {
        const a = nodes[i - 1];
        const b = nodes[i];
        const segLen = Math.hypot(b.x - a.x, b.y - a.y);
        const norm = 1 - i / nodes.length;
        const speedBoost = Math.min(1.5, 0.72 + segLen * 0.045);
        const w = Math.max(1.2, thickness * norm * speedBoost);

        const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        grad.addColorStop(0, primaryColor);
        grad.addColorStop(1, secondaryColor);

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = grad;
        ctx.globalAlpha = norm * 0.26;
        ctx.lineWidth = w * 2.2;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = grad;
        ctx.globalAlpha = norm * 0.92;
        ctx.lineWidth = w;
        ctx.stroke();
      }

      // Luminous leading tip orb
      ctx.globalAlpha = 0.95;
      ctx.beginPath();
      ctx.arc(nodes[0].x, nodes[0].y, Math.max(3, thickness * 0.34), 0, Math.PI * 2);
      ctx.fillStyle = '#f5f3ff';
      ctx.fill();

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      container.removeEventListener('pointermove', handleMove);
      container.removeEventListener('pointerleave', handleLeave);
    };
  }, [primaryColor, secondaryColor, thickness, segmentCount, smoothing, idleOrbit, prefersReduced]);

  return (
    <div
      ref={containerRef}
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-[#060010]/90 ${className}`}
    >
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />
      <div className="pointer-events-none relative z-10 select-none text-center">
        <p className="font-[family-name:var(--font-display)] text-lg font-semibold text-white/90">
          Move cursor across the stage
        </p>
        <p className="mt-1 text-xs text-[#a19cb8]">
          Verlet-integrated ribbon trail with velocity taper
        </p>
      </div>
    </div>
  );
}

export default CursorRibbonTrail;
