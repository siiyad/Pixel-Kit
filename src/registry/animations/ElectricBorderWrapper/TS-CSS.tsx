'use client';

import { Zap } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';
import { useEffect, useId, useMemo, useRef } from 'react';
import './ElectricBorderWrapper.css';

export interface ElectricBorderWrapperProps {
  color?: string;
  chaos?: number;
  speed?: number;
  thickness?: number;
  radius?: number;
  glow?: number;
  children?: ReactNode;
  className?: string;
}

export function ElectricBorderWrapper({
  color = '#a78bfa',
  chaos = 1.0,
  speed = 1.0,
  thickness = 2,
  radius = 24,
  glow = 0.85,
  children,
  className = '',
}: ElectricBorderWrapperProps) {
  const rawId = useId();
  const filterId = useMemo(() => `pk-elec-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`, [rawId]);
  const turbRef = useRef<SVGFETurbulenceElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const turb = turbRef.current;
    if (!turb || prefersReduced) return;

    let rafId = 0;
    const start = performance.now();
    let lastUpdate = 0;

    const step = (now: number) => {
      if (now - lastUpdate >= 65) {
        lastUpdate = now;
        const t = (now - start) * 0.001 * speed;
        const fx = 0.02 + Math.sin(t * 2.1) * 0.007;
        const fy = 0.03 + Math.cos(t * 1.7) * 0.009;
        turb.setAttribute('baseFrequency', `${fx.toFixed(4)} ${fy.toFixed(4)}`);
        turb.setAttribute('seed', String(Math.floor(t * 8) % 100));
      }
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [speed, prefersReduced]);

  return (
    <div className={`pk-electric-wrap ${className}`} style={{ borderRadius: `${radius}px` }}>
      <svg className="pk-electric-defs" aria-hidden="true">
        <defs>
          <filter id={filterId} x="-12%" y="-12%" width="124%" height="124%">
            <feTurbulence ref={turbRef} type="fractalNoise" baseFrequency="0.022 0.035" numOctaves="2" seed="1" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale={String(Math.round(8 * chaos))} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>
      <div
        className="pk-electric-ring"
        style={{
          borderRadius: `${radius}px`,
          border: `${Math.max(1, thickness + 1)}px solid ${color}`,
          filter: prefersReduced ? `blur(${Math.round(6 * glow)}px)` : `url(#${filterId}) blur(${Math.round(5 * glow)}px)`,
          opacity: Math.min(0.95, 0.55 * glow),
        }}
        aria-hidden="true"
      />
      <div
        className="pk-electric-ring"
        style={{
          borderRadius: `${radius}px`,
          border: `${thickness}px solid ${color}`,
          filter: prefersReduced ? 'none' : `url(#${filterId})`,
        }}
        aria-hidden="true"
      />
      <div className="pk-electric-body" style={{ borderRadius: `${Math.max(4, radius - 2)}px` }}>
        {children ?? (
          <div className="pk-electric-demo">
            <div className="pk-electric-icon" style={{ color }}>
              <Zap size={20} />
            </div>
            <div>
              <h3 className="pk-electric-title">High-Voltage Surface</h3>
              <p className="pk-electric-desc">
                Live SVG turbulence displacement traces ionized plasma arcs around any rounded card container.
              </p>
            </div>
            <div className="pk-electric-meta">
              <span>Arc Displacement</span>
              <span style={{ color }}>{Math.round(8 * chaos)}px</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ElectricBorderWrapper;
