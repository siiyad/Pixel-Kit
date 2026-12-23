'use client';

import { useEffect, useRef } from 'react';

export interface LightRaysProps {
  rayColor?: string;
  rayCount?: number;
  speed?: number;
  spread?: number;
  className?: string;
}

export function LightRays({
  rayColor = '#9d7aff',
  rayCount = 9,
  speed = 0.7,
  spread = 0.9,
  className = '',
}: LightRaysProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = 0;
    let height = 0;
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

    const render = () => {
      ctx.fillStyle = '#060010';
      ctx.fillRect(0, 0, width, height);

      const originX = width * 0.5;
      const originY = -height * 0.14;

      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      // Overhead source halo
      const halo = ctx.createRadialGradient(originX, 0, 10, originX, 0, width * 0.45);
      halo.addColorStop(0, `${rayColor}66`);
      halo.addColorStop(1, 'transparent');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, width, height);

      for (let i = 0; i < rayCount; i++) {
        const frac = rayCount === 1 ? 0.5 : i / (rayCount - 1);
        const baseAngle = (frac - 0.5) * 1.15 * spread;
        const sway = Math.sin(t * speed + i * 1.35) * 0.065;
        const angle = baseAngle + sway;
        const beamHalf = 0.045 + (i % 3) * 0.018;
        const len = Math.hypot(width, height) * 1.15;

        const x1 = originX + Math.sin(angle - beamHalf) * len;
        const y1 = originY + Math.cos(angle - beamHalf) * len;
        const x2 = originX + Math.sin(angle + beamHalf) * len;
        const y2 = originY + Math.cos(angle + beamHalf) * len;

        const grad = ctx.createLinearGradient(originX, originY, (x1 + x2) / 2, (y1 + y2) / 2);
        const alphaHex = Math.floor((0.14 + 0.11 * (0.5 + 0.5 * Math.sin(t * speed * 1.2 + i * 2))) * 255)
          .toString(16)
          .padStart(2, '0');
        grad.addColorStop(0, `${rayColor}${alphaHex}`);
        grad.addColorStop(0.6, `${rayColor}14`);
        grad.addColorStop(1, 'transparent');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(originX, originY);
        ctx.lineTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      if (!prefersReduced) {
        t += 0.012;
        rafId = window.requestAnimationFrame(render);
      }
    };

    resize();
    render();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [rayColor, rayCount, speed, spread]);

  return <canvas ref={canvasRef} className={`block h-full w-full ${className}`} aria-hidden="true" />;
}

export default LightRays;
