'use client';

import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import type { ReactNode } from 'react';
import { useRef, useState } from 'react';

export interface CrosshairFocusGuideProps {
  lineColor?: string;
  stiffness?: number;
  damping?: number;
  showCoords?: boolean;
  lineStyle?: 'solid' | 'dashed';
  children?: ReactNode;
  className?: string;
}

export function CrosshairFocusGuide({
  lineColor = '#38bdf8',
  stiffness = 320,
  damping = 30,
  showCoords = true,
  lineStyle = 'dashed',
  children,
  className = '',
}: CrosshairFocusGuideProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const [coords, setCoords] = useState({ x: 50, y: 50 });
  const [active, setActive] = useState(false);

  const rawX = useMotionValue(260);
  const rawY = useMotionValue(180);
  const smoothX = useSpring(rawX, { stiffness, damping });
  const smoothY = useSpring(rawY, { stiffness, damping });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const lx = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const ly = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
    if (prefersReduced) {
      rawX.jump(lx);
      rawY.jump(ly);
    } else {
      rawX.set(lx);
      rawY.set(ly);
    }
    setCoords({ x: Math.round(lx), y: Math.round(ly) });
    if (!active) setActive(true);
  };

  const borderStyle = lineStyle === 'dashed' ? 'dashed' : 'solid';

  return (
    <div
      ref={containerRef}
      onPointerMove={handleMove}
      onPointerEnter={() => setActive(true)}
      onPointerLeave={() => setActive(false)}
      className={`relative flex h-full w-full cursor-crosshair items-center justify-center overflow-hidden bg-[#070312]/85 select-none ${className}`}
    >
      {/* Vertical crosshair axis */}
      <motion.div
        style={{ x: smoothX, borderLeft: `1px ${borderStyle} ${lineColor}`, opacity: active ? 0.72 : 0.3 }}
        className="pointer-events-none absolute inset-y-0 left-0 w-0 transition-opacity duration-200"
        aria-hidden="true"
      />

      {/* Horizontal crosshair axis */}
      <motion.div
        style={{ y: smoothY, borderTop: `1px ${borderStyle} ${lineColor}`, opacity: active ? 0.72 : 0.3 }}
        className="pointer-events-none absolute inset-x-0 top-0 h-0 transition-opacity duration-200"
        aria-hidden="true"
      />

      {/* Target intersection reticle */}
      <motion.div
        style={{ x: smoothX, y: smoothY, borderColor: lineColor }}
        className="pointer-events-none absolute left-0 top-0 -ml-3.5 -mt-3.5 h-7 w-7 rounded-full border shadow-[0_0_20px_rgba(56,189,248,0.28)]"
        aria-hidden="true"
      >
        <span
          className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ backgroundColor: lineColor }}
        />
      </motion.div>

      {/* Coordinate HUD */}
      {showCoords && (
        <div
          className="pointer-events-none absolute bottom-4 right-4 flex items-center gap-3 rounded-full border border-white/12 bg-[#0c0818]/90 px-3.5 py-1.5 font-mono text-[11px] text-[#e4ddff] backdrop-blur-md"
          style={{ borderColor: `${lineColor}44` }}
        >
          <span>
            X <strong style={{ color: lineColor }}>{String(coords.x).padStart(3, '0')}</strong>
          </span>
          <span className="text-white/20">|</span>
          <span>
            Y <strong style={{ color: lineColor }}>{String(coords.y).padStart(3, '0')}</strong>
          </span>
        </div>
      )}

      {/* Corner registration brackets */}
      <div className="pointer-events-none absolute left-4 top-4 h-4 w-4 border-l border-t border-white/25" aria-hidden="true" />
      <div className="pointer-events-none absolute right-4 top-4 h-4 w-4 border-r border-t border-white/25" aria-hidden="true" />
      <div className="pointer-events-none absolute bottom-4 left-4 h-4 w-4 border-b border-l border-white/25" aria-hidden="true" />

      <div className="relative z-10 text-center">
        {children ?? (
          <div className="rounded-2xl border border-white/12 bg-[#0e091c]/75 px-7 py-5 backdrop-blur-md">
            <p className="font-[family-name:var(--font-display)] text-lg font-semibold text-white">
              Precision Alignment Field
            </p>
            <p className="mt-1 text-xs text-[#a19cb8]">
              Spring-damped X/Y axis guide with live viewport HUD
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default CrosshairFocusGuide;
