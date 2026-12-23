'use client';

import { motion, useReducedMotion } from 'motion/react';
import { useMemo } from 'react';

export interface BlurTextProps {
  text: string;
  animateBy?: 'words' | 'chars';
  direction?: 'up' | 'down';
  delay?: number;
  blurAmount?: number;
  className?: string;
}

export function BlurText({
  text,
  animateBy = 'words',
  direction = 'up',
  delay = 90,
  blurAmount = 12,
  className = '',
}: BlurTextProps) {
  const prefersReduced = useReducedMotion();
  const yStart = direction === 'up' ? 18 : -18;

  const units = useMemo(() => {
    if (animateBy === 'words') {
      return text.split(' ').map((word, idx, arr) => (idx < arr.length - 1 ? `${word}\u00A0` : word));
    }
    return Array.from(text).map((ch) => (ch === ' ' ? '\u00A0' : ch));
  }, [text, animateBy]);

  return (
    <span className={`inline-flex flex-wrap ${className}`} aria-label={text}>
      {units.map((unit, index) => (
        <motion.span
          key={`${unit}-${index}`}
          className="inline-block will-change-[transform,filter,opacity]"
          aria-hidden="true"
          initial={
            prefersReduced
              ? { opacity: 0 }
              : { opacity: 0, y: yStart, filter: `blur(${blurAmount}px)` }
          }
          animate={
            prefersReduced
              ? { opacity: 1 }
              : { opacity: 1, y: 0, filter: 'blur(0px)' }
          }
          transition={{
            duration: prefersReduced ? 0.2 : 0.65,
            delay: (index * delay) / 1000,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {unit}
        </motion.span>
      ))}
    </span>
  );
}

export default BlurText;
