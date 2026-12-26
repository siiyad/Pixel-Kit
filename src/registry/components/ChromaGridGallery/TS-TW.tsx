'use client';

import { motion, useMotionTemplate, useMotionValue, useSpring } from 'motion/react';
import { useRef } from 'react';

export interface ChromaGridGalleryProps {
  spotlightRadius?: number;
  columns?: number;
  borderGlow?: string;
  dimOpacity?: number;
  className?: string;
}

const ITEMS = [
  { id: '01', title: 'Prism Optics', tag: 'Shader', grad: 'from-violet-600 via-fuchsia-500 to-cyan-400', shape: 'prism' },
  { id: '02', title: 'Mercury Pool', tag: 'WebGL2', grad: 'from-cyan-500 via-blue-600 to-indigo-700', shape: 'wave' },
  { id: '03', title: 'Warp Corridor', tag: '3D Grid', grad: 'from-pink-500 via-rose-500 to-violet-600', shape: 'grid' },
  { id: '04', title: 'Solar Plasma', tag: 'Volumetric', grad: 'from-amber-400 via-orange-500 to-rose-600', shape: 'ring' },
  { id: '05', title: 'Spiral Lens', tag: 'Particles', grad: 'from-emerald-400 via-teal-500 to-cyan-600', shape: 'orbit' },
  { id: '06', title: 'Bayer Dither', tag: 'Retro GPU', grad: 'from-indigo-500 via-purple-600 to-pink-500', shape: 'dots' },
];

function ArtThumb({ shape }: { shape: string }) {
  if (shape === 'prism') {
    return (
      <svg viewBox="0 0 80 48" className="h-10 w-16 opacity-90" aria-hidden="true">
        <polygon points="18,40 40,8 62,40" fill="none" stroke="white" strokeWidth="2.2" />
        <line x1="40" y1="8" x2="72" y2="30" stroke="white" strokeWidth="1.2" opacity="0.65" />
      </svg>
    );
  }
  if (shape === 'wave') {
    return (
      <svg viewBox="0 0 80 48" className="h-10 w-16 opacity-90" aria-hidden="true">
        <path d="M6,28 Q24,8 40,24 T74,20" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M6,36 Q24,18 40,32 T74,28" fill="none" stroke="white" strokeWidth="1.4" opacity="0.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (shape === 'grid') {
    return (
      <svg viewBox="0 0 80 48" className="h-10 w-16 opacity-90" aria-hidden="true">
        <path d="M8,40 L30,10 L50,10 L72,40 M14,30 L66,30 M22,20 L58,20 M40,10 L40,40" fill="none" stroke="white" strokeWidth="1.6" />
      </svg>
    );
  }
  if (shape === 'ring') {
    return (
      <svg viewBox="0 0 80 48" className="h-10 w-16 opacity-90" aria-hidden="true">
        <circle cx="40" cy="24" r="14" fill="none" stroke="white" strokeWidth="2.2" />
        <circle cx="40" cy="24" r="7" fill="none" stroke="white" strokeWidth="1.4" strokeDasharray="3 3" />
      </svg>
    );
  }
  if (shape === 'orbit') {
    return (
      <svg viewBox="0 0 80 48" className="h-10 w-16 opacity-90" aria-hidden="true">
        <ellipse cx="40" cy="24" rx="28" ry="10" transform="rotate(-18 40 24)" fill="none" stroke="white" strokeWidth="1.8" />
        <circle cx="40" cy="24" r="4" fill="white" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 80 48" className="h-10 w-16 opacity-90" aria-hidden="true">
      <rect x="14" y="10" width="10" height="10" rx="2" fill="white" opacity="0.9" />
      <rect x="35" y="10" width="10" height="10" rx="2" fill="white" opacity="0.5" />
      <rect x="56" y="10" width="10" height="10" rx="2" fill="white" opacity="0.8" />
      <rect x="14" y="28" width="10" height="10" rx="2" fill="white" opacity="0.4" />
      <rect x="35" y="28" width="10" height="10" rx="2" fill="white" opacity="0.95" />
      <rect x="56" y="28" width="10" height="10" rx="2" fill="white" opacity="0.6" />
    </svg>
  );
}

export function ChromaGridGallery({
  spotlightRadius = 210,
  columns = 3,
  borderGlow = '#a78bfa',
  dimOpacity = 0.45,
  className = '',
}: ChromaGridGalleryProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const mx = useMotionValue(260);
  const my = useMotionValue(120);
  const sx = useSpring(mx, { stiffness: 260, damping: 28 });
  const sy = useSpring(my, { stiffness: 260, damping: 28 });

  const maskImage = useMotionTemplate`radial-gradient(${spotlightRadius}px circle at ${sx}px ${sy}px, #000 0%, rgba(0,0,0,0.8) 45%, transparent 100%)`;

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    mx.set(e.clientX - rect.left);
    my.set(e.clientY - rect.top);
  };

  const gridColsClass = columns === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <div
      ref={wrapRef}
      onPointerMove={handleMove}
      className={`relative w-full max-w-[680px] overflow-hidden rounded-3xl ${className}`}
    >
      {/* Desaturated base layer */}
      <div className={`grid gap-3.5 ${gridColsClass}`}>
        {ITEMS.map((item) => (
          <div
            key={`base-${item.id}`}
            style={{ opacity: dimOpacity }}
            className="flex h-[132px] flex-col justify-between rounded-2xl border border-white/10 bg-[#120e1c] p-4 grayscale"
          >
            <div className="flex items-center justify-between">
              <ArtThumb shape={item.shape} />
              <span className="font-mono text-[10px] text-white/50">{item.id}</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{item.title}</p>
              <p className="text-[11px] text-[#a19cb8]">{item.tag}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Vibrant color spotlight reveal layer */}
      <motion.div
        style={{ maskImage, WebkitMaskImage: maskImage }}
        className={`pointer-events-none absolute inset-0 grid gap-3.5 ${gridColsClass}`}
        aria-hidden="true"
      >
        {ITEMS.map((item) => (
          <div
            key={`chroma-${item.id}`}
            style={{ borderColor: `${borderGlow}88` }}
            className={`flex h-[132px] flex-col justify-between rounded-2xl border bg-gradient-to-br p-4 shadow-[0_12px_32px_rgba(0,0,0,0.4)] ${item.grad}`}
          >
            <div className="flex items-center justify-between">
              <ArtThumb shape={item.shape} />
              <span className="font-mono text-[10px] text-white/85">{item.id}</span>
            </div>
            <div>
              <p className="text-sm font-bold text-white drop-shadow">{item.title}</p>
              <p className="text-[11px] font-medium text-white/85">{item.tag}</p>
            </div>
          </div>
        ))}
      </motion.div>
    </div>
  );
}

export default ChromaGridGallery;
