'use client';

import { Disc3 } from 'lucide-react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { useRef, useState } from 'react';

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
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    ry.set((nx - 0.5) * maxTilt * 2);
    rx.set((0.5 - ny) * maxTilt * 2);
  };

  const handleLeave = () => {
    setHovered(false);
    rx.set(0);
    ry.set(0);
  };

  return (
    <div style={{ perspective: '950px' }} className={`inline-flex items-center justify-center py-4 pr-12 ${className}`}>
      <motion.div
        ref={ref}
        onPointerEnter={() => setHovered(true)}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        style={{ rotateX: srx, rotateY: sry, transformStyle: 'preserve-3d' }}
        className="relative h-[220px] w-[220px] cursor-pointer"
      >
        {/* Sliding vinyl record */}
        <motion.div
          animate={{
            x: hovered ? 86 : 36,
            rotate: discSpin ? 360 : 0,
          }}
          transition={{
            x: { type: 'spring', stiffness: 220, damping: 24 },
            rotate: { duration: 10, repeat: Infinity, ease: 'linear' },
          }}
          className="absolute inset-y-3 right-0 flex w-[196px] items-center justify-center rounded-full border border-white/15 bg-[repeating-radial-gradient(circle,#14111f_0px,#14111f_4px,#0b0814_5px,#0b0814_8px)] shadow-[0_18px_40px_rgba(0,0,0,0.65)]"
          aria-hidden="true"
        >
          <div
            className="flex h-16 w-16 items-center justify-center rounded-full border border-white/25"
            style={{ background: `radial-gradient(circle at 35% 35%, ${accentColor}, #1e133a)` }}
          >
            <div className="h-3.5 w-3.5 rounded-full border border-white/40 bg-[#060010]" />
          </div>
        </motion.div>

        {/* Sleeve front */}
        <div
          style={{
            background: `linear-gradient(145deg, #1b1236 0%, #0d0819 55%, ${accentColor}38 100%)`,
          }}
          className="relative z-10 flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl border border-white/18 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.6)]"
        >
          <div className="flex items-center justify-between text-[#c4b5fd]">
            <Disc3 className="h-4 w-4" style={{ color: accentColor }} />
            <span className="font-mono text-[10px] tracking-widest text-white/60">LP 04</span>
          </div>

          <div style={{ transform: 'translateZ(26px)' }} className="space-y-1">
            <h3 className="font-[family-name:var(--font-display)] text-lg font-bold leading-tight text-white">
              {title}
            </h3>
            <p className="text-xs text-[#a19cb8]">{artist}</p>
          </div>
        </div>

        {/* Floating Z-depth caption pill */}
        <div
          style={{ transform: 'translateZ(42px)', borderColor: `${accentColor}66` }}
          className="pointer-events-none absolute -bottom-3 -left-3 z-20 rounded-full border bg-[#0c0818]/92 px-3 py-1 font-mono text-[10px] text-[#e4ddff] shadow-lg backdrop-blur-md"
        >
          {hovered ? 'NOW SPINNING' : 'HOVER TO EJECT'}
        </div>
      </motion.div>
    </div>
  );
}

export default TiltedVinylCard;
