'use client';

import { motion } from 'motion/react';
import { useState } from 'react';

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
    <span className="relative inline-block h-[1.15em] w-[0.65em] overflow-hidden align-bottom tabular-nums">
      <motion.span
        animate={{ y: `-${digit * 10}%` }}
        transition={{ duration, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col leading-[1.15em]"
      >
        {DIGITS.map((d) => (
          <span key={d} className="block h-[1.15em] text-center">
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
    <div className={`flex flex-col items-center gap-5 select-none ${className}`}>
      <div className="inline-flex items-baseline rounded-3xl border border-white/14 bg-[#0d091c]/90 px-8 py-5 font-[family-name:var(--font-display)] text-5xl font-extrabold tracking-tight text-white shadow-[0_20px_54px_rgba(0,0,0,0.48)] sm:text-6xl">
        {prefix && (
          <span className="mr-1.5 text-3xl font-bold" style={{ color: accentColor }}>
            {prefix}
          </span>
        )}
        <span className="inline-flex items-baseline" aria-live="polite" aria-label={`${prefix}${formatted}${suffix}`}>
          {Array.from(formatted).map((ch, idx) =>
            ch >= '0' && ch <= '9' ? (
              <DigitWheel key={`pos-${idx}`} digit={Number(ch)} duration={duration} />
            ) : (
              <span key={`sym-${idx}`} className="inline-block px-[0.04em] leading-[1.15em]" style={{ color: accentColor }}>
                {ch}
              </span>
            )
          )}
        </span>
        {suffix && <span className="ml-1.5 text-2xl font-semibold text-[#a19cb8]">{suffix}</span>}
      </div>

      {showControls && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOffset((v) => Number((v - 142.4).toFixed(2)))}
            className="cursor-pointer rounded-full border border-white/12 bg-white/[0.05] px-4 py-1.5 text-xs font-medium text-[#d7d2ec] transition hover:border-white/25 hover:text-white"
          >
            -142
          </button>
          <button
            type="button"
            onClick={() => setOffset((v) => Number((v + 286.8).toFixed(2)))}
            style={{ backgroundColor: `${accentColor}33`, borderColor: `${accentColor}88` }}
            className="cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold text-white transition hover:brightness-115"
          >
            +287
          </button>
          <button
            type="button"
            onClick={() => setOffset(Number((Math.random() * 6800 - value + 200).toFixed(2)))}
            className="cursor-pointer rounded-full border border-white/12 bg-white/[0.05] px-4 py-1.5 text-xs font-medium text-[#d7d2ec] transition hover:border-white/25 hover:text-white"
          >
            Shuffle
          </button>
        </div>
      )}
    </div>
  );
}

export default RollingDigitCounter;
