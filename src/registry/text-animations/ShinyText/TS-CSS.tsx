'use client';

import type { CSSProperties } from 'react';
import './ShinyText.css';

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
  const style = {
    '--pk-shiny-base': baseColor,
    '--pk-shiny-peak': shineColor,
    '--pk-shiny-speed': `${speed}s`,
  } as CSSProperties;

  return (
    <span
      className={`pk-shiny-text ${disabled ? 'pk-shiny-paused' : ''} ${className}`.trim()}
      style={style}
    >
      {text}
    </span>
  );
}

export default ShinyText;
