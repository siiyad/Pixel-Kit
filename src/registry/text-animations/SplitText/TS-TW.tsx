'use client';

import { motion, useReducedMotion } from 'motion/react';
import { useMemo } from 'react';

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
    <span className={`inline-flex flex-wrap items-baseline ${className}`} aria-label={text}>
      {units.map((unit, index) => (
        <span key={`${unit}-${index}`} className="inline-block overflow-hidden pb-[0.14em] -mb-[0.14em] align-bottom" aria-hidden="true">
          <motion.span
            className="inline-block will-change-transform"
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
