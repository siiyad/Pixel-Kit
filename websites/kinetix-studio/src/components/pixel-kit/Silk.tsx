'use client';

import { useEffect, useRef } from 'react';

export interface SilkProps {
  color?: string;
  speed?: number;
  scale?: number;
  noiseIntensity?: number;
  className?: string;
}

function parseHex(hex: string): [number, number, number] {
  const c = hex.replace('#', '');
  const full = c.length === 3 ? c.split('').map((x) => x + x).join('') : c;
  const n = Number.parseInt(full, 16);
  if (Number.isNaN(n)) return [123, 77, 255];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function Silk({
  color = '#7b4dff',
  speed = 0.9,
  scale = 1.1,
  noiseIntensity = 0.14,
  className = '',
}: SilkProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const [cr, cg, cb] = parseHex(color);
    const rw = 160;
    const rh = 100;
    const off = document.createElement('canvas');
    off.width = rw;
    off.height = rh;
    const octx = off.getContext('2d');
    if (!octx) return;
    const img = octx.createImageData(rw, rh);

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
      ctx.imageSmoothingEnabled = true;
    };

    const render = () => {
      const data = img.data;
      const time = t * speed;
      for (let y = 0; y < rh; y++) {
        const v = (y / rh) * 4.2 * scale;
        for (let x = 0; x < rw; x++) {
          const u = (x / rw) * 5.2 * scale;
          const rotU = u * 0.85 - v * 0.52;
          const rotV = u * 0.52 + v * 0.85;
          const tx = rotU + 0.35 * Math.sin(rotV * 1.4 + time * 0.65);
          const fold =
            0.5 +
            0.5 *
              Math.sin(
                tx * 2.1 +
                  Math.sin(rotV * 1.9 - time * 0.48) * 1.25 +
                  Math.cos(rotU * 1.3 + time * 0.3) * 0.6
              );
          const sheen = Math.pow(fold, 1.55);
          const grain = (((Math.sin(x * 12.9898 + y * 78.233 + time) * 43758.5453) % 1) - 0.5) * noiseIntensity * 42;
          const idx = (y * rw + x) * 4;
          data[idx] = Math.max(0, Math.min(255, Math.floor(6 + cr * sheen * 0.92 + grain)));
          data[idx + 1] = Math.max(0, Math.min(255, Math.floor(2 + cg * sheen * 0.88 + grain)));
          data[idx + 2] = Math.max(0, Math.min(255, Math.floor(16 + cb * sheen * 1.05 + grain)));
          data[idx + 3] = 255;
        }
      }
      octx.putImageData(img, 0, 0);
      ctx.drawImage(off, 0, 0, width, height);

      if (!prefersReduced) {
        t += 0.018;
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
  }, [color, speed, scale, noiseIntensity]);

  return <canvas ref={canvasRef} className={`block h-full w-full ${className}`} aria-hidden="true" />;
}

export default Silk;
