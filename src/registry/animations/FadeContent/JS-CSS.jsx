'use client';

import { motion, useReducedMotion } from 'motion/react';
import './FadeContent.css';

export function FadeContent({
  children,
  blur = true,
  duration = 0.8,
  delay = 0.1,
  initialOpacity = 0,
  className = '',
}) {
  const prefersReduced = useReducedMotion();
  const useBlur = blur && !prefersReduced;

  return (
    <motion.div
      className={`pk-fade-content ${className}`.trim()}
      initial={{
        opacity: initialOpacity,
        filter: useBlur ? 'blur(10px)' : 'none',
      }}
      animate={{
        opacity: 1,
        filter: useBlur ? 'blur(0px)' : 'none',
      }}
      transition={{ duration: prefersReduced ? 0.2 : duration, delay: prefersReduced ? 0 : delay, ease: 'easeOut' }}
    >
      {children ?? (
        <div className="pk-fade-card">
          <div className="pk-fade-title">Quiet Optical Dissolve</div>
          <p className="pk-fade-desc">
            Resolves delicate sections into view without harsh vertical travel.
          </p>
        </div>
      )}
    </motion.div>
  );
}

export default FadeContent;
