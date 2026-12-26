'use client';

import { Check, Copy } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';

export interface CopyCommandPillProps {
  command?: string;
  prefix?: string;
  className?: string;
}

export function CopyCommandPill({
  command = 'npx shadcn@latest add @pixel-kit/SplitText-TS-TW',
  prefix = '$',
  className = '',
}: CopyCommandPillProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy command ${command}`}
      className={`group inline-flex max-w-full cursor-pointer items-center gap-3 rounded-full border border-white/14 bg-[#0f0c1a]/80 px-4 py-2.5 text-left font-mono text-xs text-[#e6e1f7] backdrop-blur-xl transition hover:border-[#8b5cf6]/60 hover:bg-[#161226] sm:text-[13px] ${className}`}
    >
      {prefix ? <span className="select-none text-[#8b5cf6]">{prefix}</span> : null}
      <span className="truncate">{command}</span>
      <span className="ml-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-[#a19cb8] transition group-hover:text-white">
        <AnimatePresence mode="wait" initial={false}>
          {copied ? (
            <motion.span key="done" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }}>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            </motion.span>
          ) : (
            <motion.span key="copy" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }}>
              <Copy className="h-3.5 w-3.5" />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </button>
  );
}

export default CopyCommandPill;
