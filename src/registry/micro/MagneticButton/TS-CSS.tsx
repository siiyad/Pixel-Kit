'use client';

import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import type { MouseEvent } from 'react';
import './MagneticButton.css';

export interface MagneticButtonProps {
  label?: string;
  strength?: number;
  variant?: 'primary' | 'violet' | 'glass';
  onClick?: () => void;
  className?: string;
}

export function MagneticButton({
  label = 'Launch Studio',
  strength = 0.28,
  variant = 'primary',
  onClick,
  className = '',
}: MagneticButtonProps) {
  const prefersReduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 260, damping: 18, mass: 0.4 });

  const handleMove = (event: MouseEvent<HTMLButtonElement>) => {
    if (prefersReduced) return;
    const rect = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - (rect.left + rect.width / 2)) * strength);
    y.set((event.clientY - (rect.top + rect.height / 2)) * strength);
  };

  return (
    <motion.button
      type="button"
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
      whileTap={prefersReduced ? undefined : { scale: 0.96 }}
      style={{ x: sx, y: sy }}
      className={`pk-mag-btn pk-mag-btn--${variant} ${className}`.trim()}
    >
      {label}
    </motion.button>
  );
}

export default MagneticButton;
