'use client';

import { motion, useReducedMotion } from 'motion/react';
import { useMemo } from 'react';
import './SplitText.css';

export interface SplitTextProps {
  text: string;
  splitBy?: 'chars' | 'words';
  delay?: number;
  duration?: number;
  yOffset?: number;
  className?: string;
  onComplete?: () => void;
}

export function SplitText({
  text,
  splitBy = 'chars',
  delay = 35,
  duration = 0.55,
  yOffset = 28,
  className = '',
  onComplete,
}: SplitTextProps) {
  const prefersReduced = useReducedMotion();

  const units = useMemo(() => {
    if (splitBy === 'words') {
      return text.split(' ').map((word, idx, arr) => (idx < arr.length - 1 ? `${word}\u00A0` : word));
    }
    return Array.from(text).map((ch) => (ch === ' ' ? '\u00A0' : ch));
  }, [text, splitBy]);

  return (
    <span className={`pk-split-text ${className}`.trim()} aria-label={text}>
      {units.map((unit, index) => (
        <span key={`${unit}-${index}`} className="pk-split-mask" aria-hidden="true">
          <motion.span
            className="pk-split-unit"
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: yOffset }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
            transition={{
              duration: prefersReduced ? 0.2 : duration,
              delay: (index * delay) / 1000,
              ease: [0.22, 1, 0.36, 1],
            }}
            onAnimationComplete={index === units.length - 1 ? onComplete : undefined}
          >
            {unit}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export default SplitText;
