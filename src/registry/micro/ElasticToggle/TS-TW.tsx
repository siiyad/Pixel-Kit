'use client';

import { motion } from 'motion/react';
import { useState } from 'react';

export interface ElasticToggleProps {
  label?: string;
  defaultChecked?: boolean;
  accentColor?: string;
  onChange?: (checked: boolean) => void;
  className?: string;
}

export function ElasticToggle({
  label = 'Hardware shaders',
  defaultChecked = true,
  accentColor = '#8b5cf6',
  onChange,
  className = '',
}: ElasticToggleProps) {
  const [checked, setChecked] = useState(defaultChecked);

  const toggle = () => {
    const next = !checked;
    setChecked(next);
    onChange?.(next);
  };

  return (
    <label className={`inline-flex cursor-pointer select-none items-center gap-3.5 ${className}`}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={toggle}
        className="relative flex h-8 w-14 items-center rounded-full border border-white/15 p-1 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8b5cf6]"
        style={{
          backgroundColor: checked ? accentColor : 'rgba(255,255,255,0.1)',
          justifyContent: checked ? 'flex-end' : 'flex-start',
        }}
      >
        <motion.span
          layout
          whileTap={{ width: 28 }}
          transition={{ type: 'spring', stiffness: 520, damping: 28 }}
          className="block h-6 w-6 rounded-full bg-white shadow-md"
        />
      </button>
      {label ? <span className="text-sm font-medium text-white">{label}</span> : null}
    </label>
  );
}

export default ElasticToggle;
