'use client';

import { ShieldCheck } from 'lucide-react';
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import type { ReactNode } from 'react';
import { useRef } from 'react';
import './GlareSpecularHover.css';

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
    <div style={{ perspective: `${perspective}px` }} className={`pk-glare-wrap ${className}`}>
      <motion.div
        ref={cardRef}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        style={{ rotateX: springX, rotateY: springY, scale: springScale, transformStyle: 'preserve-3d' }}
        className="pk-glare-card"
      >
        <motion.div
          className="pk-glare-sheen"
          style={{ background: glareBg, opacity: springAlpha }}
          aria-hidden="true"
        />
        <div className="pk-glare-content">
          {children ?? (
            <div className="pk-glare-demo">
              <div className="pk-glare-head">
                <div className="pk-glare-icon">
                  <ShieldCheck size={20} />
                </div>
                <span className="pk-glare-tag">01 / SPECULAR</span>
              </div>
              <div>
                <h3 className="pk-glare-title">Optical Glass Card</h3>
                <p className="pk-glare-desc">
                  Physical spring tilt synchronized with a cursor-steered directional specular reflection layer.
                </p>
              </div>
              <div className="pk-glare-divider" />
              <div className="pk-glare-foot">
                <span>Max Tilt</span>
                <span className="pk-glare-val">±{maxTilt}°</span>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default GlareSpecularHover;
