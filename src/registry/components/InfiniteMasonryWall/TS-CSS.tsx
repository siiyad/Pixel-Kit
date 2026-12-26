'use client';

import { motion } from 'motion/react';
import { useState } from 'react';
import './InfiniteMasonryWall.css';

export interface InfiniteMasonryWallProps {
  accentColor?: string;
  dimSiblings?: boolean;
  gap?: number;
  hoverScale?: number;
  className?: string;
}

const TILES = [
  { id: 'm1', title: 'Spectral Glass', tag: 'Optics', h: 128, bg: 'linear-gradient(135deg, #3b1c7a, #0f0a22)' },
  { id: 'm2', title: 'Chrome Study', tag: 'Surface', h: 176, bg: 'linear-gradient(135deg, #162d54, #0a0c1d)' },
  { id: 'm3', title: 'Kinetic Type', tag: 'Motion', h: 112, bg: 'linear-gradient(135deg, #4c1d59, #12081b)' },
  { id: 'm4', title: 'Ray Highway', tag: 'WebGL', h: 160, bg: 'linear-gradient(135deg, #0e3f5c, #090819)' },
  { id: 'm5', title: 'Ribbon Flow', tag: 'Physics', h: 128, bg: 'linear-gradient(135deg, #2e1a66, #090517)' },
  { id: 'm6', title: 'Matrix Pulse', tag: 'Grid', h: 144, bg: 'linear-gradient(135deg, #1f294d, #0a0818)' },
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
    <div className={`pk-masonry ${className}`} style={{ columnGap: `${gap}px` }}>
      {TILES.map((tile, idx) => {
        const isDimmed = dimSiblings && hovered !== null && hovered !== tile.id;
        return (
          <motion.div
            key={tile.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: isDimmed ? 0.38 : 1, y: 0, scale: hovered === tile.id ? hoverScale : 1 }}
            transition={{
              opacity: { duration: 0.22 },
              scale: { type: 'spring', stiffness: 320, damping: 24 },
              y: { duration: 0.45, delay: idx * 0.05 },
            }}
            onPointerEnter={() => setHovered(tile.id)}
            onPointerLeave={() => setHovered(null)}
            style={{
              height: `${tile.h}px`,
              marginBottom: `${gap}px`,
              background: tile.bg,
              borderColor: hovered === tile.id ? `${accentColor}aa` : 'rgba(255,255,255,0.1)',
            }}
            className="pk-masonry-tile"
          >
            <div className="pk-masonry-head">
              <span className="pk-masonry-dot" style={{ backgroundColor: accentColor }} />
              <span className="pk-masonry-tag">{tile.tag}</span>
            </div>
            <p className="pk-masonry-title">{tile.title}</p>
          </motion.div>
        );
      })}
    </div>
  );
}

export default InfiniteMasonryWall;
