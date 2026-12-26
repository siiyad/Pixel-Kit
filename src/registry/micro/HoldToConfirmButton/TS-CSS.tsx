'use client';

import { Check, Lock } from 'lucide-react';
import { motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import './HoldToConfirmButton.css';

export interface HoldToConfirmButtonProps {
  label?: string;
  confirmedLabel?: string;
  holdMs?: number;
  accentColor?: string;
  successColor?: string;
  className?: string;
}

export function HoldToConfirmButton({
  label = 'Hold to Deploy',
  confirmedLabel = 'Deployed',
  holdMs = 1100,
  accentColor = '#8b5cf6',
  successColor = '#10b981',
  className = '',
}: HoldToConfirmButtonProps) {
  const [holding, setHolding] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [progress, setProgress] = useState(0);
  const rafRef = useRef(0);
  const startRef = useRef(0);

  const stopHold = useCallback(() => {
    window.cancelAnimationFrame(rafRef.current);
    setHolding(false);
    setProgress(0);
  }, []);

  const beginHold = useCallback(() => {
    if (confirmed) {
      setConfirmed(false);
      setProgress(0);
      return;
    }
    setHolding(true);
    startRef.current = performance.now();

    const tick = (now: number) => {
      const pct = Math.min(1, (now - startRef.current) / Math.max(300, holdMs));
      setProgress(pct);
      if (pct >= 1) {
        setHolding(false);
        setConfirmed(true);
      } else {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };
    rafRef.current = window.requestAnimationFrame(tick);
  }, [confirmed, holdMs]);

  useEffect(() => () => window.cancelAnimationFrame(rafRef.current), []);

  return (
    <motion.button
      type="button"
      onPointerDown={beginHold}
      onPointerUp={() => {
        if (!confirmed) stopHold();
      }}
      onPointerLeave={() => {
        if (holding) stopHold();
      }}
      onKeyDown={(e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) beginHold();
      }}
      onKeyUp={(e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !confirmed) stopHold();
      }}
      animate={{ scale: holding ? 0.95 : 1 }}
      transition={{ type: 'spring', stiffness: 420, damping: 26 }}
      style={{ borderColor: confirmed ? `${successColor}aa` : holding ? `${accentColor}aa` : 'rgba(255,255,255,0.16)' }}
      className={`pk-hold-btn ${className}`}
    >
      <span
        aria-hidden="true"
        className="pk-hold-progress"
        style={{
          backgroundColor: confirmed ? successColor : accentColor,
          transform: `scaleX(${confirmed ? 1 : progress})`,
          opacity: confirmed ? 0.28 : 0.42,
        }}
      />
      <span className="pk-hold-label">
        {confirmed ? (
          <>
            <Check size={16} style={{ color: successColor }} />
            <span>{confirmedLabel}</span>
          </>
        ) : (
          <>
            <Lock size={16} style={{ color: accentColor }} />
            <span>{holding ? `${Math.round(progress * 100)}%` : label}</span>
          </>
        )}
      </span>
    </motion.button>
  );
}

export default HoldToConfirmButton;
