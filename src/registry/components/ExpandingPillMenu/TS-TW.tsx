'use client';

import { ArrowUpRight, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';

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
    <div className={`flex min-h-[260px] w-full items-start justify-center pt-4 ${className}`}>
      <motion.div
        layout
        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
        style={{
          width: open ? `${expandedWidth}px` : '142px',
          borderColor: open ? `${accentColor}66` : 'rgba(255,255,255,0.14)',
        }}
        className="overflow-hidden rounded-[26px] border bg-[#0e0a1d]/92 shadow-[0_24px_60px_rgba(0,0,0,0.58)] backdrop-blur-xl"
      >
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-sm font-semibold text-white"
        >
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: accentColor }} />
            {label}
          </span>
          {open ? <X className="h-4 w-4 text-[#a19cb8]" /> : <Menu className="h-4 w-4 text-[#a19cb8]" />}
        </button>

        <AnimatePresence initial={false}>
          {open && (
            <motion.ul
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="border-t border-white/10 p-2"
            >
              {ITEMS.map((item, idx) => (
                <motion.li
                  key={item.title}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.045, duration: 0.22 }}
                >
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="group flex w-full cursor-pointer items-center justify-between rounded-2xl px-3.5 py-2.5 text-left transition hover:bg-white/[0.06]"
                  >
                    <div>
                      <p className="text-sm font-medium text-white">{item.title}</p>
                      <p className="text-[11px] text-[#a19cb8]">{item.desc}</p>
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#a19cb8] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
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
