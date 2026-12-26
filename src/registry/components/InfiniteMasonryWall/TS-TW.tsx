'use client';

import { motion } from 'motion/react';
import { useState } from 'react';

export interface InfiniteMasonryWallProps {
  accentColor?: string;
  dimSiblings?: boolean;
  gap?: number;
  hoverScale?: number;
  className?: string;
}

const TILES = [
  { id: 'm1', title: 'Spectral Glass', tag: 'Optics', h: 'h-32', grad: 'from-[#3b1c7a] to-[#0f0a22]' },
  { id: 'm2', title: 'Chrome Study', tag: 'Surface', h: 'h-44', grad: 'from-[#162d54] to-[#0a0c1d]' },
  { id: 'm3', title: 'Kinetic Type', tag: 'Motion', h: 'h-28', grad: 'from-[#4c1d59] to-[#12081b]' },
  { id: 'm4', title: 'Ray Highway', tag: 'WebGL', h: 'h-40', grad: 'from-[#0e3f5c] to-[#090819]' },
  { id: 'm5', title: 'Ribbon Flow', tag: 'Physics', h: 'h-32', grad: 'from-[#2e1a66] to-[#090517]' },
  { id: 'm6', title: 'Matrix Pulse', tag: 'Grid', h: 'h-36', grad: 'from-[#1f294d] to-[#0a0818]' },
];

export function InfiniteMasonryWall({
  accentColor = '#8b5cf6',
  dimSiblings = true,
  gap = 12,
  hoverScale = 1.03,
  className = '',
}: InfiniteMasonryWallProps) {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div
      className={`columns-2 gap-3 w-full max-w-[640px] sm:columns-3 ${className}`}
      style={{ columnGap: `${gap}px` }}
    >
      {TILES.map((tile, idx) => {
        const isDimmed = dimSiblings && hovered !== null && hovered !== tile.id;
        return (
          <motion.div
            key={tile.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{
              opacity: isDimmed ? 0.38 : 1,
              y: 0,
              scale: hovered === tile.id ? hoverScale : 1,
            }}
            transition={{
              opacity: { duration: 0.22 },
              scale: { type: 'spring', stiffness: 320, damping: 24 },
              y: { duration: 0.45, delay: idx * 0.05 },
            }}
            onPointerEnter={() => setHovered(tile.id)}
            onPointerLeave={() => setHovered(null)}
            style={{
              marginBottom: `${gap}px`,
              borderColor: hovered === tile.id ? `${accentColor}aa` : 'rgba(255,255,255,0.1)',
            }}
            className={`break-inside-avoid flex flex-col justify-between rounded-2xl border bg-gradient-to-br p-4 shadow-[0_14px_34px_rgba(0,0,0,0.42)] cursor-pointer ${tile.h} ${tile.grad}`}
          >
            <div className="flex items-center justify-between">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: accentColor }} />
              <span className="font-mono text-[10px] text-white/55">{tile.tag}</span>
            </div>
            <p className="font-[family-name:var(--font-display)] text-sm font-semibold text-white">
              {tile.title}
            </p>
          </motion.div>
        );
      })}
    </div>
  );
}

export default InfiniteMasonryWall;
