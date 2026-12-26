'use client';

import { useEffect, useRef } from 'react';

export function HeroDotWave() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let raf = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let mouseX = 0.5;
    let mouseY = 0.5;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = (e.clientX - rect.left) / Math.max(rect.width, 1);
      mouseY = (e.clientY - rect.top) / Math.max(rect.height, 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      const isLight = document.documentElement.dataset.theme === 'light';
      const cols = Math.min(54, Math.max(32, Math.floor(width / 24)));
      const rows = 18;
      const time = t * 0.00055;

      for (let r = 0; r < rows; r++) {
        const rn = r / (rows - 1);
        for (let c = 0; c < cols; c++) {
          const cn = c / (cols - 1);
          // Arching perspective wave echoing React Bits 2.0 dotted backdrop
          const x = cn * width;
          const arch = Math.sin(cn * Math.PI * 1.9 + time + rn * 0.65) * 46 + Math.cos(cn * Math.PI * 3.1 - time * 0.8) * 18;
          const spread = (rn - 0.5) * 260 + (cn - 0.5) * Math.sin(rn * Math.PI) * 90;
          const y = height * 0.56 + arch + spread * 0.55;

          const edgeFade = Math.pow(Math.sin(cn * Math.PI), 0.7) * Math.sin(rn * Math.PI);
          const centerDip = Math.min(1, Math.hypot((cn - 0.5) * 1.65, (rn - 0.35) * 1.35) * 1.15);
          const mDist = Math.hypot(cn - mouseX, rn - mouseY);
          const hoverBoost = mDist < 0.24 ? (1 - mDist / 0.24) * 0.5 : 0;

          const alpha = Math.max(0, Math.min(0.95, edgeFade * centerDip * 0.92 + hoverBoost * 0.4));
          if (alpha < 0.04) continue;

          const hueMix = Math.sin(cn * 3.4 + time * 0.4) * 0.5 + 0.5;
          const radius = 1.05 + alpha * 1.5;

          if (isLight) {
            ctx.fillStyle = `rgba(${Math.round(82 + hueMix * 45)}, ${Math.round(45 + hueMix * 30)}, ${Math.round(180 + hueMix * 40)}, ${alpha * 0.5})`;
          } else {
            ctx.fillStyle = `rgba(${Math.round(158 + hueMix * 68)}, ${Math.round(118 + hueMix * 56)}, ${Math.round(248)}, ${alpha * 0.88})`;
          }
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!prefersReduced) {
        raf = window.requestAnimationFrame(draw);
      }
    };

    raf = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-90"
    />
  );
}
