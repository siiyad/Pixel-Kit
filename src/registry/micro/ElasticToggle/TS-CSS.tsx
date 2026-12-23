'use client';

import { motion } from 'motion/react';
import { useState } from 'react';
import './ElasticToggle.css';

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
    <label className={`pk-toggle-wrap ${className}`.trim()}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={toggle}
        className={`pk-toggle-track ${checked ? 'is-on' : ''}`}
        style={{ backgroundColor: checked ? accentColor : 'rgba(255,255,255,0.1)' }}
      >
        <motion.span
          layout
          whileTap={{ width: 28 }}
          transition={{ type: 'spring', stiffness: 520, damping: 28 }}
          className="pk-toggle-thumb"
        />
      </button>
      {label ? <span className="pk-toggle-label">{label}</span> : null}
    </label>
  );
}

export default ElasticToggle;
