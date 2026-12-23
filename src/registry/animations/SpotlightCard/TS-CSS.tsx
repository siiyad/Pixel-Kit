'use client';

import { useRef, useState, type MouseEvent, type ReactNode } from 'react';
import './SpotlightCard.css';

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
  return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${alpha})`;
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
      className={`pk-spotlight-card ${className}`.trim()}
    >
      <div
        aria-hidden="true"
        className="pk-spotlight-beam"
        style={{
          opacity,
          background: `radial-gradient(${radius}px circle at ${pos.x}px ${pos.y}px, ${hexToRgba(spotlightColor, intensity)}, transparent 70%)`,
        }}
      />
      <div className="pk-spotlight-body">
        {children ?? (
          <>
            <h3 className="pk-spotlight-title">Ambient Glass Surface</h3>
            <p className="pk-spotlight-desc">
              Sweep your pointer across this card to reveal a crisp radial illumination anchored to cursor coordinates.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default SpotlightCard;
