'use client';

import { motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';

export interface FadeContentProps {
  children?: ReactNode;
  blur?: boolean;
  duration?: number;
  delay?: number;
  initialOpacity?: number;
  className?: string;
}

export function FadeContent({
  children,
  blur = true,
  duration = 0.8,
  delay = 0.1,
  initialOpacity = 0,
  className = '',
}: FadeContentProps) {
  const prefersReduced = useReducedMotion();
  const useBlur = blur && !prefersReduced;

  return (
    <motion.div
      className={className}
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
        <div className="max-w-sm rounded-2xl border border-white/12 bg-white/[0.04] p-6 text-left backdrop-blur-md">
          <div className="mb-2 text-sm font-semibold text-white">Quiet Optical Dissolve</div>
          <p className="text-sm text-[#a19cb8]">
            Resolves delicate sections into view without harsh vertical travel.
          </p>
        </div>
      )}
    </motion.div>
  );
}

export default FadeContent;
