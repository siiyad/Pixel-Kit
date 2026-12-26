'use client';

import { Disc3 } from 'lucide-react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { useRef, useState } from 'react';
import './TiltedVinylCard.css';

export interface TiltedVinylCardProps {
  title?: string;
  artist?: string;
  accentColor?: string;
  maxTilt?: number;
  discSpin?: boolean;
  className?: string;
}

export function TiltedVinylCard({
  title = 'Midnight Optics',
  artist = 'Pixel-Kit Editions',
  accentColor = '#8b5cf6',
  maxTilt = 12,
  discSpin = true,
  className = '',
}: TiltedVinylCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 260, damping: 24 });
  const sry = useSpring(ry, { stiffness: 260, damping: 24 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    ry.set(((e.clientX - rect.left) / rect.width - 0.5) * maxTilt * 2);
    rx.set((0.5 - (e.clientY - rect.top) / rect.height) * maxTilt * 2);
  };

  return (
    <div style={{ perspective: '950px' }} className={`pk-vinyl-wrap ${className}`}>
      <motion.div
        ref={ref}
        onPointerEnter={() => setHovered(true)}
        onPointerMove={handleMove}
        onPointerLeave={() => {
          setHovered(false);
          rx.set(0);
          ry.set(0);
        }}
        style={{ rotateX: srx, rotateY: sry, transformStyle: 'preserve-3d' }}
        className="pk-vinyl-stage"
      >
        <motion.div
          animate={{ x: hovered ? 86 : 36, rotate: discSpin ? 360 : 0 }}
          transition={{
            x: { type: 'spring', stiffness: 220, damping: 24 },
            rotate: { duration: 10, repeat: Infinity, ease: 'linear' },
          }}
          className="pk-vinyl-disc"
          aria-hidden="true"
        >
          <div className="pk-vinyl-label" style={{ background: `radial-gradient(circle at 35% 35%, ${accentColor}, #1e133a)` }}>
            <div className="pk-vinyl-spindle" />
          </div>
        </motion.div>

        <div className="pk-vinyl-sleeve" style={{ background: `linear-gradient(145deg, #1b1236 0%, #0d0819 55%, ${accentColor}38 100%)` }}>
          <div className="pk-vinyl-head">
            <Disc3 size={16} style={{ color: accentColor }} />
            <span className="pk-vinyl-code">LP 04</span>
          </div>
          <div className="pk-vinyl-copy">
            <h3>{title}</h3>
            <p>{artist}</p>
          </div>
        </div>

        <div className="pk-vinyl-badge" style={{ borderColor: `${accentColor}66` }}>
          {hovered ? 'NOW SPINNING' : 'HOVER TO EJECT'}
        </div>
      </motion.div>
    </div>
  );
}

export default TiltedVinylCard;
