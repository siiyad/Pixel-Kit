'use client';

import { useRef, useState, type MouseEvent, type ReactNode } from 'react';

export interface SpotlightCardProps {
  children?: ReactNode;
  spotlightColor?: string;
  radius?: number;
  intensity?: number;
  className?: string;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num)) return `rgba(139, 92, 246, ${alpha})`;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function SpotlightCard({
  children,
  spotlightColor = '#8b5cf6',
  radius = 280,
  intensity = 0.28,
  className = '',
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  const handleMove = (event: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos({ x: event.clientX - rect.left, y: event.clientY - rect.top });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseEnter={() => setOpacity(1)}
      onMouseLeave={() => setOpacity(0)}
      className={`relative overflow-hidden rounded-2xl border border-white/10 bg-[#0f0c1a]/80 p-7 backdrop-blur-xl transition-colors hover:border-white/20 ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity,
          background: `radial-gradient(${radius}px circle at ${pos.x}px ${pos.y}px, ${hexToRgba(spotlightColor, intensity)}, transparent 70%)`,
        }}
      />
      <div className="relative z-10">
        {children ?? (
          <>
            <h3 className="text-lg font-semibold tracking-tight text-white">Ambient Glass Surface</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#a19cb8]">
              Sweep your pointer across this card to reveal a crisp radial illumination anchored to cursor coordinates.
            </p>
            <div className="mt-5 flex items-center gap-3 text-xs font-mono text-[#c4b5fd]">
              <span className="h-2 w-2 rounded-full bg-[#8b5cf6]" />
              Zero canvas overhead
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default SpotlightCard;
