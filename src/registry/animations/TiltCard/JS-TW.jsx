'use client';

import { useRef, useState } from 'react';

export function TiltCard({
  children,
  maxTilt = 14,
  scaleOnHover = 1.03,
  glare = true,
  className = '',
}) {
  const ref = useRef(null);
  const [state, setState] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hover: false });

  const handleMove = (event) => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    setState({ rx: (0.5 - py) * maxTilt * 2, ry: (px - 0.5) * maxTilt * 2, gx: px * 100, gy: py * 100, hover: true });
  };

  return (
    <div style={{ perspective: '950px' }} className={`inline-block ${className}`}>
      <div
        ref={ref}
        onMouseMove={handleMove}
        onMouseLeave={() => setState({ rx: 0, ry: 0, gx: 50, gy: 50, hover: false })}
        className="relative overflow-hidden rounded-2xl border border-white/12 bg-gradient-to-br from-[#19132e] via-[#0f0c1a] to-[#080512] shadow-2xl will-change-transform"
        style={{
          transform: `rotateX(${state.rx.toFixed(2)}deg) rotateY(${state.ry.toFixed(2)}deg) scale(${state.hover ? scaleOnHover : 1})`,
          transition: state.hover ? 'transform 110ms ease-out' : 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {glare && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-250"
            style={{
              opacity: state.hover ? 0.38 : 0,
              background: `radial-gradient(240px circle at ${state.gx}% ${state.gy}%, rgba(255,255,255,0.45), transparent 65%)`,
            }}
          />
        )}
        <div className="relative z-10">{children}</div>
      </div>
    </div>
  );
}

export default TiltCard;
