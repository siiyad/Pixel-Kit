'use client';

import { Cpu, Layers, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import './InteractiveCardSwap.css';

export interface InteractiveCardSwapProps {
  autoPlay?: boolean;
  intervalMs?: number;
  accentColor?: string;
  stackSpread?: number;
  tiltAngle?: number;
  className?: string;
}

const DECK = [
  { id: 'c1', tag: '01 / SHADERS', title: 'GPU Fragment Fields', copy: 'Real OGL WebGL2 light refraction, mercury normals, and anti-banding film grain.', icon: Sparkles },
  { id: 'c2', tag: '02 / DEPTH', title: 'Spring Card Stacking', copy: 'Cards arc smoothly from front to back with damped physics and crisp z-reordering.', icon: Layers },
  { id: 'c3', tag: '03 / ENGINE', title: 'Static-First Registry', copy: 'Zero-backend 4-variant component JSON ready for shadcn, jsrepo, and AI agents.', icon: Cpu },
];

export function InteractiveCardSwap({
  autoPlay = true,
  intervalMs = 2600,
  accentColor = '#8b5cf6',
  stackSpread = 22,
  tiltAngle = 4,
  className = '',
}: InteractiveCardSwapProps) {
  const [order, setOrder] = useState([0, 1, 2]);

  const swapNext = () => setOrder((prev) => [...prev.slice(1), prev[0]]);

  useEffect(() => {
    if (!autoPlay) return;
    const id = window.setInterval(swapNext, Math.max(900, intervalMs));
    return () => window.clearInterval(id);
  }, [autoPlay, intervalMs]);

  return (
    <div
      className={`pk-card-swap ${className}`}
      onClick={swapNext}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          swapNext();
        }
      }}
      aria-label="Swap stacked cards"
    >
      {order.map((cardIdx, slot) => {
        const card = DECK[cardIdx];
        const Icon = card.icon;
        return (
          <motion.div
            key={card.id}
            animate={{
              y: -slot * stackSpread,
              x: slot * (stackSpread * 0.45),
              scale: 1 - slot * 0.06,
              rotate: slot * tiltAngle,
              opacity: 1 - slot * 0.18,
              zIndex: DECK.length - slot,
            }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            style={{ borderColor: slot === 0 ? `${accentColor}aa` : 'rgba(255,255,255,0.12)' }}
            className="pk-card-swap-item"
          >
            <div className="pk-card-swap-head">
              <span className="pk-card-swap-icon" style={{ color: accentColor }}>
                <Icon size={16} />
              </span>
              <span className="pk-card-swap-tag">{card.tag}</span>
            </div>
            <div>
              <h3>{card.title}</h3>
              <p>{card.copy}</p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

export default InteractiveCardSwap;
