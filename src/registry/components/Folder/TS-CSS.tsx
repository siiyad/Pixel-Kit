'use client';

import { motion } from 'motion/react';
import { useState } from 'react';
import './Folder.css';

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
    <div style={{ transform: `scale(${size})` }} className={`pk-folder-stage ${className}`.trim()}>
      <button type="button" aria-expanded={open} aria-label={`${label} folder`} onClick={() => setOpen((v) => !v)} className="pk-folder-btn">
        <span className="pk-folder-tab" style={{ backgroundColor: color }} />
        <span className="pk-folder-back" style={{ backgroundColor: color }} />
        {SHEETS.map((sheet, idx) => (
          <motion.span
            key={sheet.title}
            animate={{ x: open ? sheet.x : 0, y: open ? sheet.y : -4 - idx * 2, rotate: open ? sheet.r : 0, scale: open ? 1 : 0.92 }}
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
            className="pk-folder-sheet"
            style={{ zIndex: 10 + idx }}
          >
            <span className="pk-folder-line" />
            <span>{sheet.title}</span>
          </motion.span>
        ))}
        <motion.span
          animate={{ rotateX: open ? -26 : 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 22 }}
          style={{ transformOrigin: 'bottom center', background: `linear-gradient(155deg, ${color}, #1b1038)` }}
          className="pk-folder-front"
        >
          <span className="pk-folder-label">{label}</span>
        </motion.span>
      </button>
    </div>
  );
}

export default Folder;
