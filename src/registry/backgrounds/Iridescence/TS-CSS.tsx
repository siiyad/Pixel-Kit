'use client';

import { useEffect, useRef } from 'react';
import './Iridescence.css';

export interface IridescenceProps {
  speed?: number;
  scale?: number;
  tintColor?: string;
  className?: string;
}

function hexRgb(hex: string): [number, number, number] {
  const c = hex.replace('#', '');
  const full = c.length === 3 ? c.split('').map((x) => x + x).join('') : c;
  const n = Number.parseInt(full, 16);
  if (Number.isNaN(n)) return [139, 92, 246];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function Iridescence({ speed = 0.9, scale = 1.2, tintColor = '#8b5cf6', className = '' }: IridescenceProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const [tr, tg, tb] = hexRgb(tintColor);
    const off = document.createElement('canvas');
    off.width = 144; off.height = 90;
    const octx = off.getContext('2d');
    if (!octx) return;
    const img = octx.createImageData(144, 90);
    let rafId = 0; let width = 0; let height = 0; let t = 0;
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
      const data = img.data; const time = t * speed;
      for (let y = 0; y < 90; y++) {
        const ny = (y / 90 - 0.5) * 3.2 * scale;
        for (let x = 0; x < 144; x++) {
          const nx = (x / 144 - 0.5) * 4.4 * scale;
          let v = Math.sin(nx + time * 0.8) + Math.sin(ny * 1.3 - time * 0.6) + Math.sin((nx + ny) * 0.9 + time * 0.5);
          v += Math.sin(Math.hypot(nx, ny) * 2.1 - time * 1.1 + v * 0.55);
          const base = 0.14 + (0.5 + 0.5 * Math.sin(v * 0.85)) * 0.86;
          const idx = (y * 144 + x) * 4;
          data[idx] = Math.min(255, Math.floor(14 + tr * base * 0.72 + Math.sin(v + 1.2) * 32));
          data[idx + 1] = Math.min(255, Math.floor(6 + tg * base * 0.58 + Math.cos(v + 2.4) * 38));
          data[idx + 2] = Math.min(255, Math.floor(28 + tb * base * 0.95 + Math.sin(v + 3.6) * 44));
          data[idx + 3] = 255;
        }
      }
      octx.putImageData(img, 0, 0);
      ctx.drawImage(off, 0, 0, width, height);
      t += 0.02; rafId = window.requestAnimationFrame(render);
    };
    resize(); render();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);
    return () => { window.cancelAnimationFrame(rafId); ro.disconnect(); };
  }, [speed, scale, tintColor]);
  return <canvas ref={canvasRef} className={`pk-iridescence-canvas ${className}`.trim()} aria-hidden="true" />;
}

export default Iridescence;
