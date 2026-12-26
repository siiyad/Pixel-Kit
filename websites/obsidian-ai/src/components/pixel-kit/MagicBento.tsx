'use client';

import { useRef, useState, type MouseEvent } from 'react';

export interface BentoItem {
  title: string;
  description: string;
  label?: string;
}

export interface MagicBentoProps {
  items?: BentoItem[];
  glowColor?: string;
  spotlightRadius?: number;
  columns?: number;
  className?: string;
}

const DEFAULT_ITEMS: BentoItem[] = [
  { label: 'Registry', title: '4-Variant Output', description: 'Every component ships in JS/TS and CSS/Tailwind from one source.' },
  { label: 'Performance', title: 'Static First', description: 'Zero runtime database calls and instant edge delivery.' },
  { label: 'Motion', title: 'Reduced-Motion Safe', description: 'Automatic opacity fallbacks honoring system preferences.' },
  { label: 'Agents', title: 'MCP & llms.txt', description: 'Machine-readable registry manifests for coding assistants.' },
];

export function MagicBento({
  items = DEFAULT_ITEMS,
  glowColor = '#8b5cf6',
  spotlightRadius = 260,
  columns = 2,
  className = '',
}: MagicBentoProps) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);

  const handleMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = gridRef.current?.getBoundingClientRect();
    if (!rect) return;
    setCursor({ x: event.clientX - rect.left, y: event.clientY - rect.top });
  };

  return (
    <div
      ref={gridRef}
      onMouseMove={handleMove}
      onMouseLeave={() => setCursor(null)}
      className={`grid w-full max-w-2xl gap-3.5 ${className}`}
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {items.map((item) => (
        <article
          key={item.title}
          className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0d0919]/85 p-5 backdrop-blur-xl transition-colors hover:border-white/20"
        >
          {cursor && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: `radial-gradient(${spotlightRadius}px circle at ${cursor.x}px ${cursor.y}px, ${glowColor}2e, transparent 70%)`,
              }}
            />
          )}
          <div className="relative z-10">
            {item.label ? <div className="mb-2 font-mono text-[11px] text-[#b794ff]">{item.label}</div> : null}
            <h3 className="text-base font-semibold tracking-tight text-white">{item.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#a19cb8]">{item.description}</p>
          </div>
        </article>
      ))}
    </div>
  );
}

export default MagicBento;
