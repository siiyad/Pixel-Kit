'use client';

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import './RotatingText.css';

export interface RotatingTextProps {
  texts?: string[];
  prefix?: string;
  interval?: number;
  accentColor?: string;
  pauseOnHover?: boolean;
  className?: string;
}

const DEFAULT_TEXTS = ['interfaces', 'shaders', 'systems', 'experiences'];

export function RotatingText({
  texts = DEFAULT_TEXTS,
  prefix = 'Build',
  interval = 2400,
  accentColor = '#8b5cf6',
  pauseOnHover = true,
  className = '',
}: RotatingTextProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const prefersReduced = useReducedMotion();
  const safeTexts = texts.length > 0 ? texts : DEFAULT_TEXTS;

  useEffect(() => {
    if (paused || safeTexts.length < 2) return;
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % safeTexts.length);
    }, interval);
    return () => window.clearInterval(id);
  }, [paused, interval, safeTexts.length]);

  const current = safeTexts[index % safeTexts.length];

  return (
    <span
      className={`pk-rotating-wrap ${className}`.trim()}
      onMouseEnter={() => pauseOnHover && setPaused(true)}
      onMouseLeave={() => pauseOnHover && setPaused(false)}
    >
      {prefix ? <span>{prefix}</span> : null}
      <span className="pk-rotating-pill" style={{ backgroundColor: accentColor }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={current}
            className="pk-rotating-item"
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: '105%' }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: '0%' }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: '-105%' }}
            transition={{ duration: prefersReduced ? 0.16 : 0.36, ease: [0.22, 1, 0.36, 1] }}
          >
            {current}
          </motion.span>
        </AnimatePresence>
      </span>
    </span>
  );
}

export default RotatingText;
