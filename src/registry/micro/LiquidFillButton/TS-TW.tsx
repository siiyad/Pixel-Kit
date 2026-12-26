'use client';

import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useRef, useState } from 'react';

export interface LiquidFillButtonProps {
  label?: string;
  fillColor?: string;
  textColor?: string;
  hoverTextColor?: string;
  duration?: number;
  className?: string;
}

export function LiquidFillButton({
  label = 'Explore Registry',
  fillColor = '#8b5cf6',
  textColor = '#ffffff',
  hoverTextColor = '#ffffff',
  duration = 0.42,
  className = '',
}: LiquidFillButtonProps) {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const [hovered, setHovered] = useState(false);

  const measure = (e: React.PointerEvent<HTMLButtonElement>) => {
    const el = btnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setOrigin({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <motion.button
      ref={btnRef}
      type="button"
      onPointerEnter={(e) => {
        measure(e);
        setHovered(true);
      }}
      onPointerMove={measure}
      onPointerLeave={(e) => {
        measure(e);
        setHovered(false);
      }}
      whileTap={{ scale: 0.96 }}
      style={{ borderColor: hovered ? fillColor : 'rgba(255,255,255,0.18)' }}
      className={`relative inline-flex cursor-pointer items-center gap-2.5 overflow-hidden rounded-full border bg-[#0e091e] px-8 py-3.5 text-sm font-semibold shadow-[0_14px_38px_rgba(0,0,0,0.45)] transition-colors ${className}`}
    >
      <span
        aria-hidden="true"
        style={{
          left: `${origin.x}%`,
          top: `${origin.y}%`,
          backgroundColor: fillColor,
          transform: hovered ? 'translate(-50%, -50%) scale(1)' : 'translate(-50%, -50%) scale(0)',
          transition: `transform ${duration}s cubic-bezier(0.22, 1, 0.36, 1)`,
        }}
        className="pointer-events-none absolute h-[320%] w-[180%] rounded-full"
      />
      <span
        className="relative z-10 inline-flex items-center gap-2 transition-colors duration-200"
        style={{ color: hovered ? hoverTextColor : textColor }}
      >
        <span>{label}</span>
        <ArrowRight className={`h-4 w-4 transition-transform duration-200 ${hovered ? 'translate-x-1' : ''}`} />
      </span>
    </motion.button>
  );
}

export default LiquidFillButton;
