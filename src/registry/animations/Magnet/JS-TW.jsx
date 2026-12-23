'use client';

import { useEffect, useRef, useState } from 'react';

export function Magnet({
  children,
  padding = 72,
  strength = 3,
  disabled = false,
  className = '',
}) {
  const wrapperRef = useRef(null);
  const [active, setActive] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (disabled || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setActive(false);
      setOffset({ x: 0, y: 0 });
      return;
    }

    const handleMove = (event) => {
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

  return (
    <div ref={wrapperRef} className={`inline-block ${className}`}>
      <div
        className="will-change-transform"
        style={{
          transform: `translate3d(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px, 0)`,
          transition: active ? 'transform 140ms ease-out' : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {children ?? (
          <button
            type="button"
            className="rounded-full border border-white/15 bg-white px-6 py-3 text-sm font-semibold text-[#060010]"
          >
            Move cursor close
          </button>
        )}
      </div>
    </div>
  );
}

export default Magnet;
