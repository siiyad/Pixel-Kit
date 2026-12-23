'use client';

import type { CSSProperties } from 'react';

export interface ShinyTextProps {
  text: string;
  speed?: number;
  disabled?: boolean;
  baseColor?: string;
  shineColor?: string;
  className?: string;
}

export function ShinyText({
  text,
  speed = 4,
  disabled = false,
  baseColor = '#9d96b8',
  shineColor = '#ffffff',
  className = '',
}: ShinyTextProps) {
  const style: CSSProperties = {
    backgroundImage: `linear-gradient(120deg, ${baseColor} 35%, ${shineColor} 50%, ${baseColor} 65%)`,
    backgroundSize: '220% 100%',
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    color: 'transparent',
    animation: disabled ? 'none' : `pk-shiny-sweep ${speed}s linear infinite`,
  };

  return (
    <span className={`pk-shiny-tw inline-block font-medium ${className}`} style={style}>
      {text}
      <style>{`@keyframes pk-shiny-sweep { 0% { background-position: 100% 0; } 100% { background-position: -100% 0; } } @media (prefers-reduced-motion: reduce) { .pk-shiny-tw { animation: none !important; } }`}</style>
    </span>
  );
}

export default ShinyText;
