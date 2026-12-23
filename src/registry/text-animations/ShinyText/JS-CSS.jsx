'use client';

import './ShinyText.css';

export function ShinyText({
  text,
  speed = 4,
  disabled = false,
  baseColor = '#9d96b8',
  shineColor = '#ffffff',
  className = '',
}) {
  const style = {
    '--pk-shiny-base': baseColor,
    '--pk-shiny-peak': shineColor,
    '--pk-shiny-speed': `${speed}s`,
  };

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
