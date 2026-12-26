'use client';

import { motion, useReducedMotion } from 'motion/react';
import { useId, useState } from 'react';

export interface GooeyToggleSwitchProps {
  label?: string;
  activeColor?: string;
  inactiveColor?: string;
  gooStrength?: number;
  defaultChecked?: boolean;
  className?: string;
}

export function GooeyToggleSwitch({
  label = 'Ambient Bloom',
  activeColor = '#8b5cf6',
  inactiveColor = '#52525b',
  gooStrength = 6,
  defaultChecked = true,
  className = '',
}: GooeyToggleSwitchProps) {
  const [checked, setChecked] = useState(defaultChecked);
  const rawId = useId();
  const filterId = `pk-goo-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const shouldReduceMotion = useReducedMotion();

  const targetX = checked ? 84 : 28;
  const thumbColor = checked ? activeColor : inactiveColor;

  const leadSpring = shouldReduceMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 460, damping: 28, mass: 0.65 };

  const trailSpring = shouldReduceMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 195, damping: 20, mass: 0.95 };

  return (
    <div className={`inline-flex flex-col items-center gap-4 select-none ${className}`}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => setChecked((prev) => !prev)}
        style={{
          borderColor: checked ? `${activeColor}66` : 'rgba(255,255,255,0.14)',
          boxShadow: checked
            ? `0 14px 36px rgba(0,0,0,0.55), 0 0 28px ${activeColor}33`
            : '0 14px 36px rgba(0,0,0,0.5)',
        }}
        className="relative inline-flex h-[56px] w-[116px] cursor-pointer items-center justify-center rounded-full border bg-[#0d091b] p-0.5 transition-colors duration-300 outline-none focus-visible:ring-2 focus-visible:ring-violet-400/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060010]"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-1 rounded-full transition-opacity duration-300"
          style={{
            background: `linear-gradient(90deg, ${activeColor}26 0%, ${activeColor}0c 100%)`,
            opacity: checked ? 1 : 0,
          }}
        />

        <svg
          viewBox="0 0 112 52"
          className="relative h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <filter
              id={filterId}
              x="-15%"
              y="-30%"
              width="130%"
              height="160%"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur in="SourceGraphic" stdDeviation={gooStrength} result="blur" />
              <feColorMatrix
                in="blur"
                mode="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"
                result="goo"
              />
              <feComposite in="SourceGraphic" in2="goo" operator="atop" />
            </filter>
          </defs>

          <g filter={`url(#${filterId})`}>
            <motion.circle
              cy={26}
              r={12.5}
              initial={false}
              animate={{ cx: targetX, fill: thumbColor }}
              transition={trailSpring}
            />
            <motion.circle
              cy={26}
              r={16.5}
              initial={false}
              animate={{ cx: targetX, fill: thumbColor }}
              transition={leadSpring}
            />
          </g>

          <motion.circle
            cy={26}
            r={7}
            initial={false}
            animate={{
              cx: targetX,
              opacity: checked ? 0.35 : 0.16,
              scale: checked ? 1 : 0.85,
            }}
            transition={leadSpring}
            fill="#ffffff"
            className="pointer-events-none"
            style={{ transformOrigin: 'center' }}
          />
        </svg>
      </button>

      <div className="flex items-center gap-2.5 text-xs">
        <span className="font-medium text-zinc-200">{label}</span>
        <span
          className="rounded-full border px-2 py-0.5 font-mono text-[11px] font-medium transition-colors duration-200"
          style={{
            borderColor: checked ? `${activeColor}55` : 'rgba(255,255,255,0.12)',
            backgroundColor: checked ? `${activeColor}1f` : 'rgba(255,255,255,0.04)',
            color: checked ? '#f5f3ff' : '#a1a1aa',
          }}
        >
          {checked ? 'Active' : 'Standby'}
        </span>
      </div>
    </div>
  );
}

export default GooeyToggleSwitch;
