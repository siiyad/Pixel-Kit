'use client';

import { Compass, Home, Layers, Search, Settings, Terminal } from 'lucide-react';
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'motion/react';
import { useRef, useState, type ReactNode } from 'react';

export interface DockItem {
  label: string;
  icon: ReactNode;
  onClick?: () => void;
}

export interface DockProps {
  items?: DockItem[];
  baseItemSize?: number;
  magnification?: number;
  distance?: number;
  className?: string;
}

const DEFAULT_ITEMS: DockItem[] = [
  { label: 'Home', icon: <Home className="h-5 w-5" /> },
  { label: 'Explore', icon: <Compass className="h-5 w-5" /> },
  { label: 'Layers', icon: <Layers className="h-5 w-5" /> },
  { label: 'Search', icon: <Search className="h-5 w-5" /> },
  { label: 'CLI', icon: <Terminal className="h-5 w-5" /> },
  { label: 'Settings', icon: <Settings className="h-5 w-5" /> },
];

function DockTile({
  item,
  mouseX,
  baseItemSize,
  magnification,
  distance,
}: {
  item: DockItem;
  mouseX: MotionValue<number>;
  baseItemSize: number;
  magnification: number;
  distance: number;
}) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const delta = useTransform(mouseX, (val) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return distance + 1;
    return val - (rect.left + rect.width / 2);
  });

  const targetSize = useTransform(delta, [-distance, 0, distance], [baseItemSize, magnification, baseItemSize]);
  const size = useSpring(targetSize, { mass: 0.14, stiffness: 220, damping: 16 });

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={item.onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      aria-label={item.label}
      style={{ width: size, height: size }}
      className="relative flex cursor-pointer items-center justify-center rounded-2xl border border-white/12 bg-white/[0.06] text-white/90 transition-colors hover:border-[#8b5cf6]/60 hover:bg-[#8b5cf6]/20 hover:text-white"
    >
      {item.icon}
      {hovered && (
        <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-white/12 bg-[#0b0716]/95 px-2.5 py-1 text-[11px] font-medium text-white shadow-lg">
          {item.label}
        </span>
      )}
    </motion.button>
  );
}

export function Dock({
  items = DEFAULT_ITEMS,
  baseItemSize = 46,
  magnification = 68,
  distance = 130,
  className = '',
}: DockProps) {
  const mouseX = useMotionValue(Number.POSITIVE_INFINITY);

  return (
    <div
      onMouseMove={(e) => mouseX.set(e.clientX)}
      onMouseLeave={() => mouseX.set(Number.POSITIVE_INFINITY)}
      className={`inline-flex items-end gap-2.5 rounded-3xl border border-white/12 bg-[#0c0818]/80 px-3.5 py-2.5 backdrop-blur-xl ${className}`}
      style={{ minHeight: baseItemSize + 22 }}
    >
      {items.map((item) => (
        <DockTile
          key={item.label}
          item={item}
          mouseX={mouseX}
          baseItemSize={baseItemSize}
          magnification={magnification}
          distance={distance}
        />
      ))}
    </div>
  );
}

export default Dock;
