'use client';

import { Check, Copy } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import './CopyCommandPill.css';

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
    <button type="button" onClick={handleCopy} aria-label={`Copy command ${command}`} className={`pk-cmd-pill ${className}`.trim()}>
      {prefix ? <span className="pk-cmd-prefix">{prefix}</span> : null}
      <span className="pk-cmd-text">{command}</span>
      <span className="pk-cmd-icon">
        <AnimatePresence mode="wait" initial={false}>
          {copied ? (
            <motion.span key="done" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }}>
              <Check size={14} color="#34d399" />
            </motion.span>
          ) : (
            <motion.span key="copy" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }}>
              <Copy size={14} />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </button>
  );
}

export default CopyCommandPill;
