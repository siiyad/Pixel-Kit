'use client';

import './OrbitalLoader.css';

export interface OrbitalLoaderProps {
  size?: number;
  speed?: number;
  color?: string;
  label?: string;
  className?: string;
}

export function OrbitalLoader({
  size = 52,
  speed = 1.1,
  color = '#8b5cf6',
  label = 'Compiling shaders',
  className = '',
}: OrbitalLoaderProps) {
  return (
    <div role="status" aria-live="polite" className={`pk-orbital ${className}`.trim()}>
      <div className="pk-orbital-rings" style={{ width: size, height: size }}>
        <span className="pk-orbital-outer" style={{ borderTopColor: color, animationDuration: `${speed}s` }} />
        <span
          className="pk-orbital-inner"
          style={{ borderBottomColor: color, animationDuration: `${(speed * 1.45).toFixed(2)}s` }}
        />
        <span className="pk-orbital-core" style={{ backgroundColor: color }} />
      </div>
      {label ? <span className="pk-orbital-label">{label}</span> : null}
    </div>
  );
}

export default OrbitalLoader;
