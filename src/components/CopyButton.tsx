'use client';

import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { useToast } from './Toast';

interface CopyButtonProps {
  text: string;
  label?: string;
  toastMessage?: string;
  className?: string;
}

export function CopyButton({ text, label = 'Copy', toastMessage, className = '' }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const { notify } = useToast();

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      notify(toastMessage || 'Copied to clipboard');
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => void onCopy()}
      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border border-[var(--inset-border)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-hover)] ${className}`}
    >
      {copied ? <Check className="h-3.5 w-3.5 text-[#4ade80]" /> : <Copy className="h-3.5 w-3.5 text-[var(--text-muted)]" />}
      <span>{copied ? 'Copied' : label}</span>
    </button>
  );
}
