'use client';

import { useEffect, useRef } from 'react';
import './LightRays.css';

export interface LightRaysProps {
  rayColor?: string;
  rayCount?: number;
  speed?: number;
  spread?: number;
  className?: string;
}

export function LightRays({ rayColor = '#9d7aff', rayCount = 9, speed = 0.7, spread = 0.9, className = '' }: LightRaysProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    let rafId = 0; let width = 0; let height = 0; let t = 0;
    const resize = () => {
      const parent = canvas.parentElement; const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent?.clientWidth || window.innerWidth; height = parent?.clientHeight || 400;
      canvas.width = Math.max(1, Math.floor(width * dpr)); canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const render = () => {
      ctx.fillStyle = '#060010'; ctx.fillRect(0, 0, width, height);
      const ox = width * 0.5; const oy = -height * 0.14;
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < rayCount; i++) {
        const frac = rayCount === 1 ? 0.5 : i / (rayCount - 1);
        const angle = (frac - 0.5) * 1.15 * spread + Math.sin(t * speed + i * 1.35) * 0.065;
        const bh = 0.045 + (i % 3) * 0.018; const len = Math.hypot(width, height) * 1.15;
        const grad = ctx.createLinearGradient(ox, oy, ox + Math.sin(angle) * len, oy + Math.cos(angle) * len);
        grad.addColorStop(0, `${rayColor}30`); grad.addColorStop(0.6, `${rayColor}10`); grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad; ctx.beginPath(); ctx.moveTo(ox, oy);
        ctx.lineTo(ox + Math.sin(angle - bh) * len, oy + Math.cos(angle - bh) * len);
        ctx.lineTo(ox + Math.sin(angle + bh) * len, oy + Math.cos(angle + bh) * len);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore(); t += 0.012; rafId = window.requestAnimationFrame(render);
    };
    resize(); render();
    const ro = new ResizeObserver(resize); if (canvas.parentElement) ro.observe(canvas.parentElement);
    return () => { window.cancelAnimationFrame(rafId); ro.disconnect(); };
  }, [rayColor, rayCount, speed, spread]);
  return <canvas ref={canvasRef} className={`pk-rays-canvas ${className}`.trim()} aria-hidden="true" />;
}

export default LightRays;
