'use client';

import { motion, useReducedMotion } from 'motion/react';
import './AnimatedContent.css';

export function AnimatedContent({
  children,
  direction = 'vertical',
  distance = 42,
  duration = 0.6,
  delay = 0,
  initialScale = 0.96,
  reverse = false,
  className = '',
}) {
  const prefersReduced = useReducedMotion();
  const signed = reverse ? -distance : distance;
  const initialOffset = direction === 'vertical' ? { y: signed } : { x: signed };

  return (
    <motion.div
      className={`pk-animated-content ${className}`.trim()}
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: initialScale, ...initialOffset }}
      animate={prefersReduced ? { opacity: 1 } : { opacity: 1, scale: 1, x: 0, y: 0 }}
      transition={{ duration: prefersReduced ? 0.2 : duration, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children ?? (
        <div className="pk-animated-card">
          <div className="pk-animated-title">Choreographed Module</div>
          <p className="pk-animated-desc">
            GPU-composited entrance wrapper built for cards, metrics, and section blocks.
          </p>
        </div>
      )}
    </motion.div>
  );
}

export default AnimatedContent;
