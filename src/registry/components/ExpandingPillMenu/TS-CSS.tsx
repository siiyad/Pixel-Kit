'use client';

import { ArrowUpRight, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import './ExpandingPillMenu.css';

export interface ExpandingPillMenuProps {
  label?: string;
  accentColor?: string;
  expandedWidth?: number;
  defaultOpen?: boolean;
  className?: string;
}

const ITEMS = [
  { title: 'Shader Gallery', desc: '10 GPU WebGL backgrounds' },
  { title: 'Kinetic Text', desc: 'Spring & cipher headlines' },
  { title: 'Motion Wrappers', desc: 'Physics decks & hover glare' },
  { title: 'MCP Registry', desc: '4-flavor shadcn compatible' },
];

export function ExpandingPillMenu({
  label = 'Explore',
  accentColor = '#8b5cf6',
  expandedWidth = 320,
  defaultOpen = false,
  className = '',
}: ExpandingPillMenuProps) {
  const [open, setOpen] = useState(defaultOpen);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className={`pk-expand-menu-wrap ${className}`}>
      <motion.div
        layout
        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
        style={{
          width: open ? `${expandedWidth}px` : '142px',
          borderColor: open ? `${accentColor}66` : 'rgba(255,255,255,0.14)',
        }}
        className="pk-expand-menu"
      >
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="pk-expand-menu-trigger">
          <span className="pk-expand-menu-brand">
            <span className="pk-expand-menu-dot" style={{ backgroundColor: accentColor }} />
            {label}
          </span>
          {open ? <X size={16} /> : <Menu size={16} />}
        </button>

        <AnimatePresence initial={false}>
          {open && (
            <motion.ul
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="pk-expand-menu-list"
            >
              {ITEMS.map((item, idx) => (
                <motion.li
                  key={item.title}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.045, duration: 0.22 }}
                >
                  <button type="button" onClick={() => setOpen(false)} className="pk-expand-menu-item">
                    <div>
                      <p className="pk-expand-menu-title">{item.title}</p>
                      <p className="pk-expand-menu-desc">{item.desc}</p>
                    </div>
                    <ArrowUpRight size={14} />
                  </button>
                </motion.li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

export default ExpandingPillMenu;
