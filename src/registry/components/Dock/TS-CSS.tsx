'use client';

import { Compass, Home, Layers, Search, Settings, Terminal } from 'lucide-react';
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'motion/react';
import { useRef, useState, type ReactNode } from 'react';
import './Dock.css';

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
  { label: 'Home', icon: <Home size={18} /> },
  { label: 'Explore', icon: <Compass size={18} /> },
  { label: 'Layers', icon: <Layers size={18} /> },
  { label: 'Search', icon: <Search size={18} /> },
  { label: 'CLI', icon: <Terminal size={18} /> },
  { label: 'Settings', icon: <Settings size={18} /> },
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
      aria-label={item.label}
      style={{ width: size, height: size }}
      className="pk-dock-item"
    >
      {item.icon}
      {hovered && <span className="pk-dock-tip">{item.label}</span>}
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
      className={`pk-dock ${className}`.trim()}
      style={{ minHeight: baseItemSize + 22 }}
    >
      {items.map((item) => (
        <DockTile key={item.label} item={item} mouseX={mouseX} baseItemSize={baseItemSize} magnification={magnification} distance={distance} />
      ))}
    </div>
  );
}

export default Dock;
