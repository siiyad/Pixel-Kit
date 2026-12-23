'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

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
    if (disabled) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const handleMove = (event: MouseEvent) => {
      const el = wrapperRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = event.clientX - cx;
      const dy = event.clientY - cy;

      if (Math.abs(dx) < rect.width / 2 + padding && Math.abs(dy) < rect.height / 2 + padding) {
        setActive(true);
        setOffset({ x: dx / strength, y: dy / strength });
      } else {
        setActive(false);
        setOffset({ x: 0, y: 0 });
      }
    };

    const handleLeave = () => {
      setActive(false);
      setOffset({ x: 0, y: 0 });
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseleave', handleLeave);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseleave', handleLeave);
    };
  }, [padding, strength, disabled]);

  const tx = disabled ? 0 : offset.x;
  const ty = disabled ? 0 : offset.y;
  const isEngaged = disabled ? false : active;

  return (
    <div ref={wrapperRef} className={`inline-block ${className}`}>
      <div
        className="will-change-transform"
        style={{
          transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`,
          transition: isEngaged ? 'transform 140ms ease-out' : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {children ?? (
          <button
            type="button"
            className="rounded-full border border-white/15 bg-white px-6 py-3 text-sm font-semibold text-[#060010] shadow-lg transition hover:bg-[#efeaff]"
          >
            Move cursor close
          </button>
        )}
      </div>
    </div>
  );
}

export default Magnet;
