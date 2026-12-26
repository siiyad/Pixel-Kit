'use client';

import { Bookmark, Code2, Copy, Plus, Share2, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';

export interface RadialOrbitMenuProps {
  radius?: number;
  spreadAngle?: number;
  accentColor?: string;
  defaultOpen?: boolean;
  className?: string;
}

const ACTIONS = [
  { label: 'Spark', icon: Sparkles },
  { label: 'Copy', icon: Copy },
  { label: 'Code', icon: Code2 },
  { label: 'Save', icon: Bookmark },
  { label: 'Share', icon: Share2 },
];

export function RadialOrbitMenu({
  radius = 96,
  spreadAngle = 220,
  accentColor = '#8b5cf6',
  defaultOpen = true,
  className = '',
}: RadialOrbitMenuProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [selected, setSelected] = useState('Ready');

  const startDeg = -90 - spreadAngle / 2;
  const stepDeg = ACTIONS.length > 1 ? spreadAngle / (ACTIONS.length - 1) : 0;

  return (
    <div className={`relative flex h-[240px] w-[260px] flex-col items-center justify-center select-none ${className}`}>
      <div className="relative flex items-center justify-center">
        {ACTIONS.map((action, idx) => {
          const Icon = action.icon;
          const rad = ((startDeg + idx * stepDeg) * Math.PI) / 180;
          const tx = open ? Math.cos(rad) * radius : 0;
          const ty = open ? Math.sin(rad) * radius : 0;

          return (
            <motion.button
              key={action.label}
              type="button"
              aria-label={action.label}
              onClick={() => {
                setSelected(action.label);
                setOpen(false);
              }}
              animate={{
                x: tx,
                y: ty,
                scale: open ? 1 : 0.4,
                opacity: open ? 1 : 0,
              }}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 360, damping: 22, delay: open ? idx * 0.03 : 0 }}
              style={{ borderColor: `${accentColor}66` }}
              className="absolute flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border bg-[#120c24]/95 text-[#e4ddff] shadow-[0_10px_28px_rgba(0,0,0,0.5)] backdrop-blur-md transition-colors hover:text-white"
            >
              <Icon className="h-4 w-4" />
            </motion.button>
          );
        })}

        <motion.button
          type="button"
          onClick={() => setOpen((o) => !o)}
          whileTap={{ scale: 0.92 }}
          aria-expanded={open}
          aria-label="Toggle radial menu"
          style={{
            background: `linear-gradient(135deg, ${accentColor}, #5227ff)`,
            boxShadow: `0 0 32px ${accentColor}55`,
          }}
          className="relative z-10 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border border-white/25 text-white"
        >
          <motion.span animate={{ rotate: open ? 45 : 0 }} transition={{ type: 'spring', stiffness: 380, damping: 22 }}>
            <Plus className="h-6 w-6" />
          </motion.span>
        </motion.button>
      </div>

      <span className="mt-16 font-mono text-[11px] text-[#a19cb8]">Last action: {selected}</span>
    </div>
  );
}

export default RadialOrbitMenu;
