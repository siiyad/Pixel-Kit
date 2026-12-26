'use client';

import { motion, useMotionTemplate, useMotionValue, useSpring } from 'motion/react';
import { useRef } from 'react';
import './ChromaGridGallery.css';

export interface ChromaGridGalleryProps {
  spotlightRadius?: number;
  columns?: number;
  borderGlow?: string;
  dimOpacity?: number;
  className?: string;
}

const ITEMS = [
  { id: '01', title: 'Prism Optics', tag: 'Shader', bg: 'linear-gradient(135deg, #7c3aed, #d946ef, #22d3ee)' },
  { id: '02', title: 'Mercury Pool', tag: 'WebGL2', bg: 'linear-gradient(135deg, #06b6d4, #2563eb, #4338ca)' },
  { id: '03', title: 'Warp Corridor', tag: '3D Grid', bg: 'linear-gradient(135deg, #ec4899, #f43f5e, #7c3aed)' },
  { id: '04', title: 'Solar Plasma', tag: 'Volumetric', bg: 'linear-gradient(135deg, #fbbf24, #f97316, #e11d48)' },
  { id: '05', title: 'Spiral Lens', tag: 'Particles', bg: 'linear-gradient(135deg, #34d399, #14b8a6, #0891b2)' },
  { id: '06', title: 'Bayer Dither', tag: 'Retro GPU', bg: 'linear-gradient(135deg, #6366f1, #9333ea, #ec4899)' },
];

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

  const gridStyle = { gridTemplateColumns: `repeat(${columns === 2 ? 2 : 3}, minmax(0, 1fr))` };

  return (
    <div ref={wrapRef} onPointerMove={handleMove} className={`pk-chroma-gallery ${className}`}>
      <div className="pk-chroma-grid" style={gridStyle}>
        {ITEMS.map((item) => (
          <div key={`b-${item.id}`} className="pk-chroma-card is-mono" style={{ opacity: dimOpacity }}>
            <span className="pk-chroma-id">{item.id}</span>
            <div>
              <p className="pk-chroma-title">{item.title}</p>
              <p className="pk-chroma-tag">{item.tag}</p>
            </div>
          </div>
        ))}
      </div>
      <motion.div
        style={{ ...gridStyle, maskImage, WebkitMaskImage: maskImage }}
        className="pk-chroma-grid pk-chroma-overlay"
        aria-hidden="true"
      >
        {ITEMS.map((item) => (
          <div
            key={`c-${item.id}`}
            className="pk-chroma-card is-vivid"
            style={{ background: item.bg, borderColor: `${borderGlow}88` }}
          >
            <span className="pk-chroma-id is-vivid">{item.id}</span>
            <div>
              <p className="pk-chroma-title">{item.title}</p>
              <p className="pk-chroma-tag is-vivid">{item.tag}</p>
            </div>
          </div>
        ))}
      </motion.div>
    </div>
  );
}

export default ChromaGridGallery;
