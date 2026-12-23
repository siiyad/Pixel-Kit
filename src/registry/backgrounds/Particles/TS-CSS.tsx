'use client';

import { useEffect, useRef } from 'react';
import './Particles.css';

export interface ParticlesProps {
  count?: number;
  speed?: number;
  particleColor?: string;
  linkDistance?: number;
  showLinks?: boolean;
  className?: string;
}

export function Particles({ count = 64, speed = 0.6, particleColor = '#c4b5fd', linkDistance = 110, showLinks = true, className = '' }: ParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    let rafId = 0; let width = 0; let height = 0; let seed = 1337;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const nodes = Array.from({ length: count }, () => ({ x: rand(), y: rand(), vx: (rand() - 0.5) * 0.0012, vy: (rand() - 0.5) * 0.0012, r: 1.2 + rand() * 2 }));
    const resize = () => {
      const parent = canvas.parentElement; const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent?.clientWidth || window.innerWidth; height = parent?.clientHeight || 400;
      canvas.width = Math.max(1, Math.floor(width * dpr)); canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const render = () => {
      ctx.fillStyle = '#060010'; ctx.fillRect(0, 0, width, height);
      for (const n of nodes) { n.x += n.vx * speed; n.y += n.vy * speed; if (n.x < 0 || n.x > 1) n.vx *= -1; if (n.y < 0 || n.y > 1) n.vy *= -1; }
      if (showLinks) {
        ctx.strokeStyle = particleColor;
        for (let i = 0; i < nodes.length; i++) {
          for (let j = i + 1; j < nodes.length; j++) {
            const dist = Math.hypot((nodes[i].x - nodes[j].x) * width, (nodes[i].y - nodes[j].y) * height);
            if (dist < linkDistance) { ctx.globalAlpha = (1 - dist / linkDistance) * 0.24; ctx.beginPath(); ctx.moveTo(nodes[i].x * width, nodes[i].y * height); ctx.lineTo(nodes[j].x * width, nodes[j].y * height); ctx.stroke(); }
          }
        }
      }
      ctx.fillStyle = particleColor; ctx.globalAlpha = 0.72;
      for (const n of nodes) { ctx.beginPath(); ctx.arc(n.x * width, n.y * height, n.r, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1; rafId = window.requestAnimationFrame(render);
    };
    resize(); render();
    const ro = new ResizeObserver(resize); if (canvas.parentElement) ro.observe(canvas.parentElement);
    return () => { window.cancelAnimationFrame(rafId); ro.disconnect(); };
  }, [count, speed, particleColor, linkDistance, showLinks]);
  return <canvas ref={canvasRef} className={`pk-particles-canvas ${className}`.trim()} aria-hidden="true" />;
}

export default Particles;
