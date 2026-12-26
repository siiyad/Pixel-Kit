'use client';

import { Bookmark, Code2, Copy, Plus, Share2, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import './RadialOrbitMenu.css';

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
    <div className={`pk-radial-menu ${className}`}>
      <div className="pk-radial-hub">
        {ACTIONS.map((action, idx) => {
          const Icon = action.icon;
          const rad = ((startDeg + idx * stepDeg) * Math.PI) / 180;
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
                x: open ? Math.cos(rad) * radius : 0,
                y: open ? Math.sin(rad) * radius : 0,
                scale: open ? 1 : 0.4,
                opacity: open ? 1 : 0,
              }}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 360, damping: 22, delay: open ? idx * 0.03 : 0 }}
              style={{ borderColor: `${accentColor}66` }}
              className="pk-radial-item"
            >
              <Icon size={16} />
            </motion.button>
          );
        })}
        <motion.button
          type="button"
          onClick={() => setOpen((o) => !o)}
          whileTap={{ scale: 0.92 }}
          aria-expanded={open}
          aria-label="Toggle radial menu"
          style={{ background: `linear-gradient(135deg, ${accentColor}, #5227ff)`, boxShadow: `0 0 32px ${accentColor}55` }}
          className="pk-radial-trigger"
        >
          <motion.span animate={{ rotate: open ? 45 : 0 }} transition={{ type: 'spring', stiffness: 380, damping: 22 }}>
            <Plus size={22} />
          </motion.span>
        </motion.button>
      </div>
      <span className="pk-radial-status">Last action: {selected}</span>
    </div>
  );
}

export default RadialOrbitMenu;
