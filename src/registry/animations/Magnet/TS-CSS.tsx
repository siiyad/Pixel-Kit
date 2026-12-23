'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import './Magnet.css';

export interface MagnetProps {
  children?: ReactNode;
  padding?: number;
  strength?: number;
  disabled?: boolean;
  className?: string;
}

export function Magnet({
  children,
  padding = 72,
  strength = 3,
  disabled = false,
  className = '',
}: MagnetProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (disabled || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const handleMove = (event: MouseEvent) => {
      const el = wrapperRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);

      if (Math.abs(dx) < rect.width / 2 + padding && Math.abs(dy) < rect.height / 2 + padding) {
        setActive(true);
        setOffset({ x: dx / strength, y: dy / strength });
      } else {
        setActive(false);
        setOffset({ x: 0, y: 0 });
      }
    };

    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, [padding, strength, disabled]);

  const tx = disabled ? 0 : offset.x;
  const ty = disabled ? 0 : offset.y;
  const isEngaged = disabled ? false : active;

  return (
    <div ref={wrapperRef} className={`pk-magnet ${className}`.trim()}>
      <div
        className={`pk-magnet-inner ${isEngaged ? 'is-active' : ''}`}
        style={{ transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)` }}
      >
        {children ?? (
          <button type="button" className="pk-magnet-default">
            Move cursor close
          </button>
        )}
      </div>
    </div>
  );
}

export default Magnet;
