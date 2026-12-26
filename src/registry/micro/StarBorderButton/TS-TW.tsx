'use client';

import { Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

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
      className={`group relative inline-flex cursor-pointer overflow-hidden rounded-full bg-white/10 shadow-[0_14px_40px_rgba(0,0,0,0.45)] ${className}`}
    >
      <motion.span
        animate={{ rotate: 360 }}
        transition={{ duration: Math.max(1.2, speed), repeat: Infinity, ease: 'linear' }}
        style={{
          background: `conic-gradient(from 0deg, transparent 0deg, ${colorA} 42deg, transparent 90deg, transparent 180deg, ${colorB} 222deg, transparent 270deg)`,
        }}
        className="pointer-events-none absolute -inset-[120%] opacity-90"
        aria-hidden="true"
      />
      <span className="relative z-10 inline-flex items-center gap-2.5 rounded-full bg-[#0a0616] px-7 py-3 text-sm font-semibold tracking-tight text-white transition group-hover:bg-[#100a22]">
        <Sparkles className="h-4 w-4" style={{ color: colorA }} />
        <span>{label}</span>
      </span>
    </motion.button>
  );
}

export default StarBorderButton;
