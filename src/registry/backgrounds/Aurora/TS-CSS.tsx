'use client';

import { useEffect, useRef } from 'react';
import './Aurora.css';

export interface AuroraProps {
  colorA?: string;
  colorB?: string;
  colorC?: string;
  speed?: number;
  amplitude?: number;
  className?: string;
}

export function Aurora({ colorA = '#5227ff', colorB = '#8b5cf6', colorC = '#38bdf8', speed = 0.9, amplitude = 0.65, className = '' }: AuroraProps) {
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

    const drawRibbon = (color: string, phase: number, yBase: number, spread: number, alpha: number) => {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = alpha;
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, 'transparent');
      grad.addColorStop(0.3, color);
      grad.addColorStop(0.7, color);
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.beginPath();
      for (let i = 0; i <= 36; i++) {
        const px = (i / 36) * width;
        const py = height * yBase + Math.sin(i * 0.25 + t * speed + phase) * height * 0.14 * amplitude - spread;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      for (let i = 36; i >= 0; i--) {
        const px = (i / 36) * width;
        const py = height * yBase + Math.sin(i * 0.25 + t * speed + phase) * height * 0.1 * amplitude + spread;
        ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.filter = `blur(${Math.max(24, Math.min(64, width * 0.05))}px)`;
      ctx.fill();
      ctx.restore();
    };

    const render = () => {
      ctx.fillStyle = '#060010';
      ctx.fillRect(0, 0, width, height);
      drawRibbon(colorA, 0.2, 0.34, height * 0.22, 0.72);
      drawRibbon(colorB, 2.1, 0.44, height * 0.18, 0.6);
      drawRibbon(colorC, 4.3, 0.28, height * 0.12, 0.36);
      if (!prefersReduced) { t += 0.012; rafId = window.requestAnimationFrame(render); }
    };

    resize();
    render();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);
    return () => { window.cancelAnimationFrame(rafId); ro.disconnect(); };
  }, [colorA, colorB, colorC, speed, amplitude]);

  return <canvas ref={canvasRef} className={`pk-aurora-canvas ${className}`.trim()} aria-hidden="true" />;
}

export default Aurora;
