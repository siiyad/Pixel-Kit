'use client';

import { motion } from 'motion/react';
import { useState } from 'react';

export interface FolderProps {
  color?: string;
  size?: number;
  label?: string;
  className?: string;
}

const SHEETS = [
  { title: 'TS-TW.tsx', x: -38, y: -36, r: -14 },
  { title: 'TS-CSS.tsx', x: 0, y: -48, r: 0 },
  { title: 'meta.json', x: 38, y: -34, r: 14 },
];

export function Folder({ color = '#6d3dff', size = 1.15, label = 'Registry', className = '' }: FolderProps) {
  const [open, setOpen] = useState(false);

  return (
    <div style={{ transform: `scale(${size})` }} className={`inline-flex items-center justify-center p-10 ${className}`}>
      <button
        type="button"
        aria-expanded={open}
        aria-label={`${label} folder`}
        onClick={() => setOpen((v) => !v)}
        className="relative h-24 w-32 cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8b5cf6]"
      >
        {/* Back tab */}
        <span
          className="absolute -top-2.5 left-0 h-5 w-12 rounded-t-lg border border-white/15"
          style={{ backgroundColor: color, filter: 'brightness(0.75)' }}
        />
        <span
          className="absolute inset-0 rounded-xl rounded-tl-none border border-white/15 shadow-xl"
          style={{ backgroundColor: color, filter: 'brightness(0.72)' }}
        />
        {/* Inner fanned sheets */}
        {SHEETS.map((sheet, idx) => (
          <motion.span
            key={sheet.title}
            animate={{
              x: open ? sheet.x : 0,
              y: open ? sheet.y : -4 - idx * 2,
              rotate: open ? sheet.r : 0,
              scale: open ? 1 : 0.92,
            }}
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
            className="absolute left-3 right-3 top-2 flex h-16 flex-col justify-between rounded-lg border border-white/20 bg-[#f6f4ff] p-2 text-[9px] font-mono font-semibold text-[#160f2d] shadow-md"
            style={{ zIndex: 10 + idx }}
          >
            <span className="h-1 w-8 rounded-full bg-[#8b5cf6]/60" />
            <span>{sheet.title}</span>
          </motion.span>
        ))}
        {/* Front glass flap */}
        <motion.span
          animate={{ rotateX: open ? -26 : 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 22 }}
          style={{ transformOrigin: 'bottom center', background: `linear-gradient(155deg, ${color}, #1b1038)` }}
          className="absolute inset-x-0 bottom-0 z-30 flex h-[72px] items-end rounded-xl border border-white/25 p-3 shadow-2xl"
        >
          <span className="font-mono text-[10px] font-semibold tracking-wide text-white/90">{label}</span>
        </motion.span>
      </button>
    </div>
  );
}

export default Folder;
