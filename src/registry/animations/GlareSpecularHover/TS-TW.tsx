'use client';

import { ShieldCheck } from 'lucide-react';
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import type { ReactNode } from 'react';
import { useRef } from 'react';

export interface GlareSpecularHoverProps {
  maxTilt?: number;
  glareOpacity?: number;
  glareColor?: string;
  perspective?: number;
  scale?: number;
  children?: ReactNode;
  className?: string;
}

export function GlareSpecularHover({
  maxTilt = 14,
  glareOpacity = 0.34,
  glareColor = '#d8b4fe',
  perspective = 950,
  scale = 1.03,
  children,
  className = '',
}: GlareSpecularHoverProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();

  const rotX = useMotionValue(0);
  const rotY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(30);
  const hoverScale = useMotionValue(1);
  const glareAlpha = useMotionValue(0.14);

  const springX = useSpring(rotX, { stiffness: 260, damping: 24 });
  const springY = useSpring(rotY, { stiffness: 260, damping: 24 });
  const springScale = useSpring(hoverScale, { stiffness: 280, damping: 22 });
  const springGlareX = useSpring(glareX, { stiffness: 240, damping: 28 });
  const springGlareY = useSpring(glareY, { stiffness: 240, damping: 28 });
  const springAlpha = useSpring(glareAlpha, { stiffness: 220, damping: 26 });

  const glareBg = useMotionTemplate`radial-gradient(circle at ${springGlareX}% ${springGlareY}%, ${glareColor} 0%, rgba(255,255,255,0.18) 22%, transparent 66%)`;

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const ny = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    rotY.set((nx - 0.5) * maxTilt * 2);
    rotX.set((0.5 - ny) * maxTilt * 2);
    glareX.set(nx * 100);
    glareY.set(ny * 100);
    glareAlpha.set(glareOpacity);
    hoverScale.set(scale);
  };

  const handleLeave = () => {
    rotX.set(0);
    rotY.set(0);
    glareX.set(50);
    glareY.set(30);
    glareAlpha.set(0.14);
    hoverScale.set(1);
  };

  return (
    <div style={{ perspective: `${perspective}px` }} className={`inline-flex w-full max-w-[360px] justify-center ${className}`}>
      <motion.div
        ref={cardRef}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        style={{
          rotateX: springX,
          rotateY: springY,
          scale: springScale,
          transformStyle: 'preserve-3d',
        }}
        className="relative w-full overflow-hidden rounded-3xl border border-white/14 bg-gradient-to-br from-[#161028] via-[#0d0819] to-[#080412] p-7 shadow-[0_28px_72px_rgba(0,0,0,0.52)]"
      >
        <motion.div
          className="pointer-events-none absolute inset-0"
          style={{ background: glareBg, opacity: springAlpha, mixBlendMode: 'screen' }}
          aria-hidden="true"
        />

        <div className="relative z-10" style={{ transform: 'translateZ(24px)' }}>
          {children ?? (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.06] text-[#c4b5fd]">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <span className="font-mono text-xs text-[#a19cb8]">01 / SPECULAR</span>
              </div>
              <div className="space-y-2">
                <h3 className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight text-white">
                  Optical Glass Card
                </h3>
                <p className="text-sm leading-relaxed text-[#a19cb8]">
                  Physical spring tilt synchronized with a cursor-steered directional specular reflection layer.
                </p>
              </div>
              <div className="h-px w-full bg-gradient-to-r from-white/15 via-white/5 to-transparent" />
              <div className="flex items-center justify-between text-xs text-[#d7d2ec]">
                <span>Max Tilt</span>
                <span className="font-mono text-[#c4b5fd]">±{maxTilt}°</span>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default GlareSpecularHover;
