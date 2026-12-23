'use client';

import { motion, useReducedMotion } from 'motion/react';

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
      className={className}
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: initialScale, ...initialOffset }}
      animate={prefersReduced ? { opacity: 1 } : { opacity: 1, scale: 1, x: 0, y: 0 }}
      transition={{ duration: prefersReduced ? 0.2 : duration, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children ?? (
        <div className="max-w-sm rounded-2xl border border-white/12 bg-white/[0.04] p-6 text-left backdrop-blur-md">
          <div className="mb-2 text-sm font-semibold text-white">Choreographed Module</div>
          <p className="text-sm text-[#a19cb8]">
            GPU-composited entrance wrapper built for cards, metrics, and section blocks.
          </p>
        </div>
      )}
    </motion.div>
  );
}

export default AnimatedContent;
