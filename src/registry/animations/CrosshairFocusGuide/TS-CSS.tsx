'use client';

import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import type { ReactNode } from 'react';
import { useRef, useState } from 'react';
import './CrosshairFocusGuide.css';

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
      className={`pk-crosshair ${className}`}
    >
      <motion.div
        style={{ x: smoothX, borderLeft: `1px ${borderStyle} ${lineColor}`, opacity: active ? 0.72 : 0.3 }}
        className="pk-crosshair-v"
        aria-hidden="true"
      />
      <motion.div
        style={{ y: smoothY, borderTop: `1px ${borderStyle} ${lineColor}`, opacity: active ? 0.72 : 0.3 }}
        className="pk-crosshair-h"
        aria-hidden="true"
      />
      <motion.div style={{ x: smoothX, y: smoothY, borderColor: lineColor }} className="pk-crosshair-ring" aria-hidden="true">
        <span className="pk-crosshair-dot" style={{ backgroundColor: lineColor }} />
      </motion.div>
      {showCoords && (
        <div className="pk-crosshair-hud" style={{ borderColor: `${lineColor}44` }}>
          <span>X <strong style={{ color: lineColor }}>{String(coords.x).padStart(3, '0')}</strong></span>
          <span className="pk-crosshair-sep">|</span>
          <span>Y <strong style={{ color: lineColor }}>{String(coords.y).padStart(3, '0')}</strong></span>
        </div>
      )}
      <div className="pk-crosshair-content">
        {children ?? (
          <div className="pk-crosshair-card">
            <p className="pk-crosshair-title">Precision Alignment Field</p>
            <p className="pk-crosshair-sub">Spring-damped X/Y axis guide with live viewport HUD</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default CrosshairFocusGuide;
