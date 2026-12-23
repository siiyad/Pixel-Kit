'use client';

import { useRef, useState, type MouseEvent, type ReactNode } from 'react';
import './TiltCard.css';

export interface TiltCardProps {
  children?: ReactNode;
  maxTilt?: number;
  scaleOnHover?: number;
  glare?: boolean;
  className?: string;
}

export function TiltCard({
  children,
  maxTilt = 14,
  scaleOnHover = 1.03,
  glare = true,
  className = '',
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [state, setState] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hover: false });

  const handleMove = (event: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    setState({ rx: (0.5 - py) * maxTilt * 2, ry: (px - 0.5) * maxTilt * 2, gx: px * 100, gy: py * 100, hover: true });
  };

  return (
    <div className={`pk-tilt-perspective ${className}`.trim()}>
      <div
        ref={ref}
        onMouseMove={handleMove}
        onMouseLeave={() => setState({ rx: 0, ry: 0, gx: 50, gy: 50, hover: false })}
        className={`pk-tilt-card ${state.hover ? 'is-hover' : ''}`}
        style={{
          transform: `rotateX(${state.rx.toFixed(2)}deg) rotateY(${state.ry.toFixed(2)}deg) scale(${state.hover ? scaleOnHover : 1})`,
        }}
      >
        {glare && (
          <div
            aria-hidden="true"
            className="pk-tilt-glare"
            style={{
              opacity: state.hover ? 0.38 : 0,
              background: `radial-gradient(240px circle at ${state.gx}% ${state.gy}%, rgba(255,255,255,0.45), transparent 65%)`,
            }}
          />
        )}
        <div className="pk-tilt-content">{children}</div>
      </div>
    </div>
  );
}

export default TiltCard;
