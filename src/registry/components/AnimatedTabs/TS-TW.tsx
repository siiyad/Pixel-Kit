'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useId, useState } from 'react';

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

export function AnimatedTabs({
  tabs = DEFAULT_TABS,
  accentColor = '#8b5cf6',
  className = '',
}: AnimatedTabsProps) {
  const [active, setActive] = useState(tabs[0]?.id ?? '');
  const groupId = useId();
  const current = tabs.find((t) => t.id === active) ?? tabs[0];

  return (
    <div className={`w-full max-w-md space-y-4 ${className}`}>
      <div role="tablist" className="inline-flex rounded-full border border-white/10 bg-[#0b0716]/85 p-1 backdrop-blur-xl">
        {tabs.map((tab) => {
          const isActive = tab.id === current?.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActive(tab.id)}
              className={`relative cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${isActive ? 'text-white' : 'text-[#a19cb8] hover:text-white'}`}
            >
              {isActive && (
                <motion.span
                  layoutId={`pk-tab-pill-${groupId}`}
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  style={{ backgroundColor: accentColor }}
                  className="absolute inset-0 rounded-full"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>
      <div role="tabpanel" className="min-h-[84px] rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-sm leading-relaxed text-[#d7d2ec]">
        <AnimatePresence mode="wait">
          <motion.p
            key={current?.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            {current?.content}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default AnimatedTabs;
