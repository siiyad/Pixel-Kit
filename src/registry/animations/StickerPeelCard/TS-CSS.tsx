'use client';

import { useReducedMotion } from 'motion/react';
import { useState } from 'react';
import './StickerPeelCard.css';

export interface StickerPeelCardProps {
  title?: string;
  subtitle?: string;
  accentColor?: string;
  peelAmount?: number;
  sheenIntensity?: number;
  className?: string;
}

export function StickerPeelCard({
  title = 'LIMITED EDITION',
  subtitle = 'Hover or click to peel surface back',
  accentColor = '#8b5cf6',
  peelAmount = 104,
  sheenIntensity = 0.55,
  className = '',
}: StickerPeelCardProps) {
  const [peeled, setPeeled] = useState(false);
  const [hovered, setHovered] = useState(false);
  const prefersReduced = useReducedMotion();

  const curlPx = peeled ? peelAmount : hovered ? Math.round(peelAmount * 0.82) : 28;
  const clipPoly = `polygon(0 0, calc(100% - ${curlPx}px) 0, 100% ${curlPx}px, 100% 100%, 0 100%)`;
  const transition = prefersReduced
    ? 'none'
    : 'clip-path 420ms cubic-bezier(0.22, 1, 0.36, 1), width 420ms cubic-bezier(0.22, 1, 0.36, 1), height 420ms cubic-bezier(0.22, 1, 0.36, 1)';

  return (
    <div
      className={`pk-sticker-peel ${className}`}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onClick={() => setPeeled((p) => !p)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setPeeled((p) => !p);
        }
      }}
      aria-label={`${title}. ${subtitle}`}
    >
      <div className="pk-sticker-back">
        <span className="pk-sticker-back-tag">Adhesive Back</span>
        <div className="pk-sticker-back-status">
          <span className="pk-sticker-dot" style={{ backgroundColor: accentColor }} />
          <span>{peeled ? 'Locked open — click to reseal' : 'Underneath surface revealed'}</span>
        </div>
      </div>

      <div style={{ clipPath: clipPoly, transition }} className="pk-sticker-face">
        <div
          className="pk-sticker-sheen"
          style={{
            background: `linear-gradient(125deg, ${accentColor}38 0%, transparent 45%, rgba(255,255,255,${sheenIntensity * 0.28}) 100%)`,
          }}
          aria-hidden="true"
        />
        <span
          className="pk-sticker-badge"
          style={{ backgroundColor: `${accentColor}44`, borderColor: `${accentColor}88` }}
        >
          {peeled ? 'PEELED' : 'PEEL'}
        </span>
        <div>
          <h3 className="pk-sticker-title">{title}</h3>
          <p className="pk-sticker-sub">{subtitle}</p>
        </div>
      </div>

      <div style={{ width: `${curlPx}px`, height: `${curlPx}px`, transition }} className="pk-sticker-flap-wrap" aria-hidden="true">
        <div
          className="pk-sticker-flap"
          style={{
            opacity: Math.min(1, sheenIntensity + 0.2),
            background: `linear-gradient(225deg, rgba(255,255,255,0.92) 0%, ${accentColor} 56%, #1e133a 100%)`,
          }}
        />
      </div>
    </div>
  );
}

export default StickerPeelCard;
