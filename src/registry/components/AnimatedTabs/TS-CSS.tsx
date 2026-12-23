'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useId, useState } from 'react';
import './AnimatedTabs.css';

export interface TabItem {
  id: string;
  label: string;
  content: string;
}

export interface AnimatedTabsProps {
  tabs?: TabItem[];
  accentColor?: string;
  className?: string;
}

const DEFAULT_TABS: TabItem[] = [
  { id: 'preview', label: 'Preview', content: 'Inspect live spring dynamics directly inside the interactive viewport with zero rebuild delay.' },
  { id: 'code', label: 'Code', content: 'Switch cleanly between TypeScript, JavaScript, Tailwind v4, and standalone scoped CSS.' },
  { id: 'agent', label: 'Agent', content: 'Drop a single structured Markdown prompt into Cursor, Claude Code, or Antigravity.' },
];

export function AnimatedTabs({ tabs = DEFAULT_TABS, accentColor = '#8b5cf6', className = '' }: AnimatedTabsProps) {
  const [active, setActive] = useState(tabs[0]?.id ?? '');
  const groupId = useId();
  const current = tabs.find((t) => t.id === active) ?? tabs[0];

  return (
    <div className={`pk-tabs ${className}`.trim()}>
      <div role="tablist" className="pk-tabs-list">
        {tabs.map((tab) => {
          const isActive = tab.id === current?.id;
          return (
            <button key={tab.id} type="button" role="tab" aria-selected={isActive} onClick={() => setActive(tab.id)} className={`pk-tabs-btn ${isActive ? 'is-active' : ''}`}>
              {isActive && <motion.span layoutId={`pk-tab-pill-${groupId}`} transition={{ type: 'spring', stiffness: 420, damping: 32 }} style={{ backgroundColor: accentColor }} className="pk-tabs-pill" />}
              <span className="pk-tabs-label">{tab.label}</span>
            </button>
          );
        })}
      </div>
      <div role="tabpanel" className="pk-tabs-panel">
        <AnimatePresence mode="wait">
          <motion.p key={current?.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
            {current?.content}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default AnimatedTabs;
