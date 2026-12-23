'use client';

import { motion } from 'motion/react';
import { useState } from 'react';
import './BounceCards.css';

export interface BounceCardItem {
  title: string;
  subtitle: string;
  gradient: string;
}

export interface BounceCardsProps {
  cards?: BounceCardItem[];
  spread?: number;
  tiltStep?: number;
  enableHover?: boolean;
  className?: string;
}

const DEFAULT_CARDS: BounceCardItem[] = [
  { title: 'Aurora', subtitle: 'Fluid GL field', gradient: 'linear-gradient(145deg, #2b145f, #0d071d)' },
  { title: 'Silk', subtitle: 'Woven ribbons', gradient: 'linear-gradient(145deg, #431887, #120926)' },
  { title: 'Bento', subtitle: 'Pointer light', gradient: 'linear-gradient(145deg, #6b38dc, #170d30)' },
  { title: 'Stage', subtitle: '3D mockup', gradient: 'linear-gradient(145deg, #4f22a8, #0f0a21)' },
];

export function BounceCards({ cards = DEFAULT_CARDS, spread = 56, tiltStep = 7, enableHover = true, className = '' }: BounceCardsProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const mid = (cards.length - 1) / 2;

  return (
    <div className={`pk-bounce-deck ${className}`.trim()}>
      {cards.map((card, i) => {
        const offset = i - mid;
        const isHovered = enableHover && hovered === i;
        let shiftX = offset * spread;
        if (enableHover && hovered !== null && hovered !== i) shiftX += i < hovered ? -34 : 34;
        return (
          <motion.button
            key={card.title}
            type="button"
            onMouseEnter={() => enableHover && setHovered(i)}
            onMouseLeave={() => setHovered(null)}
            animate={{ opacity: 1, scale: isHovered ? 1.07 : 1, x: shiftX, y: isHovered ? -14 : Math.abs(offset) * 8, rotate: isHovered ? 0 : offset * tiltStep }}
            transition={{ type: 'spring', stiffness: 280, damping: 22 }}
            style={{ background: card.gradient, zIndex: isHovered ? 20 : i + 1 }}
            className="pk-bounce-card"
          >
            <span className="pk-bounce-pip" />
            <div>
              <div className="pk-bounce-title">{card.title}</div>
              <div className="pk-bounce-sub">{card.subtitle}</div>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}

export default BounceCards;
