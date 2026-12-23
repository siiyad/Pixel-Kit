'use client';

import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';

const VARIANT_CLASSES = {
  primary: 'bg-white text-[#060010] border-white/90 hover:bg-[#efebff]',
  violet: 'bg-[#7c3aed] text-white border-white/20 hover:bg-[#8b5cf6]',
  glass: 'bg-white/[0.06] text-white border-white/20 backdrop-blur-xl hover:bg-white/[0.12]',
};

export function MagneticButton({
  label = 'Launch Studio',
  strength = 0.28,
  variant = 'primary',
  onClick,
  className = '',
}) {
  const prefersReduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 260, damping: 18, mass: 0.4 });

  const handleMove = (event) => {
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
      className={`cursor-pointer rounded-full border px-6 py-3 text-sm font-semibold tracking-tight transition-colors ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {label}
    </motion.button>
  );
}

export default MagneticButton;
