'use client';

import { Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import './StarBorderButton.css';

export interface StarBorderButtonProps {
  label?: string;
  colorA?: string;
  colorB?: string;
  speed?: number;
  borderWidth?: number;
  onClick?: () => void;
  className?: string;
}

export function StarBorderButton({
  label = 'Launch Studio',
  colorA = '#a78bfa',
  colorB = '#38bdf8',
  speed = 4,
  borderWidth = 1.5,
  onClick,
  className = '',
}: StarBorderButtonProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      style={{ padding: `${borderWidth}px` }}
      className={`pk-star-border ${className}`}
    >
      <motion.span
        animate={{ rotate: 360 }}
        transition={{ duration: Math.max(1.2, speed), repeat: Infinity, ease: 'linear' }}
        style={{
          background: `conic-gradient(from 0deg, transparent 0deg, ${colorA} 42deg, transparent 90deg, transparent 180deg, ${colorB} 222deg, transparent 270deg)`,
        }}
        className="pk-star-border-beam"
        aria-hidden="true"
      />
      <span className="pk-star-border-inner">
        <Sparkles size={16} style={{ color: colorA }} />
        <span>{label}</span>
      </span>
    </motion.button>
  );
}

export default StarBorderButton;
