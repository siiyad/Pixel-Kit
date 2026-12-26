'use client';

import { motion } from 'motion/react';
import { useState } from 'react';
import './RollingDigitCounter.css';

export interface RollingDigitCounterProps {
  value?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  accentColor?: string;
  duration?: number;
  showControls?: boolean;
  className?: string;
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

function DigitWheel({ digit, duration }: { digit: number; duration: number }) {
  return (
    <span className="pk-odometer-col">
      <motion.span
        animate={{ y: `-${digit * 10}%` }}
        transition={{ duration, ease: [0.22, 1, 0.36, 1] }}
        className="pk-odometer-strip"
      >
        {DIGITS.map((d) => (
          <span key={d} className="pk-odometer-digit">
            {d}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

export function RollingDigitCounter({
  value = 1248.5,
  decimals = 1,
  prefix = '$',
  suffix = 'k',
  accentColor = '#a78bfa',
  duration = 0.75,
  showControls = true,
  className = '',
}: RollingDigitCounterProps) {
  const [offset, setOffset] = useState(0);
  const current = Math.max(0, Number((value + offset).toFixed(3)));
  const formatted = current.toFixed(Math.max(0, Math.min(3, Math.round(decimals))));

  return (
    <div className={`pk-odometer-wrap ${className}`}>
      <div className="pk-odometer-box">
        {prefix && <span className="pk-odometer-prefix" style={{ color: accentColor }}>{prefix}</span>}
        <span className="pk-odometer-digits" aria-live="polite" aria-label={`${prefix}${formatted}${suffix}`}>
          {Array.from(formatted).map((ch, idx) =>
            ch >= '0' && ch <= '9' ? (
              <DigitWheel key={`pos-${idx}`} digit={Number(ch)} duration={duration} />
            ) : (
              <span key={`sym-${idx}`} className="pk-odometer-sep" style={{ color: accentColor }}>
                {ch}
              </span>
            )
          )}
        </span>
        {suffix && <span className="pk-odometer-suffix">{suffix}</span>}
      </div>

      {showControls && (
        <div className="pk-odometer-controls">
          <button type="button" onClick={() => setOffset((v) => Number((v - 142.4).toFixed(2)))} className="pk-odometer-btn">-142</button>
          <button
            type="button"
            onClick={() => setOffset((v) => Number((v + 286.8).toFixed(2)))}
            style={{ backgroundColor: `${accentColor}33`, borderColor: `${accentColor}88` }}
            className="pk-odometer-btn is-accent"
          >
            +287
          </button>
          <button type="button" onClick={() => setOffset(Number((Math.random() * 6800 - value + 200).toFixed(2)))} className="pk-odometer-btn">Shuffle</button>
        </div>
      )}
    </div>
  );
}

export default RollingDigitCounter;
