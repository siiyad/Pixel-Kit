'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';

export interface CarouselSlide {
  tag: string;
  title: string;
  description: string;
}

export interface CarouselProps {
  slides?: CarouselSlide[];
  autoplay?: boolean;
  interval?: number;
  loop?: boolean;
  className?: string;
}

const DEFAULT_SLIDES: CarouselSlide[] = [
  { tag: '01 / Shaders', title: 'GPU-tuned canvas backdrops', description: 'Aurora, Silk, Iridescence, and LightRays engineered for dark-glass interfaces.' },
  { tag: '02 / Registry', title: 'Single source of truth', description: 'Every component builds cleanly into JS/TS and CSS/Tailwind shadcn registry JSON.' },
  { tag: '03 / Studio', title: 'Browser-native creator tools', description: 'Tune backgrounds live or stage 3D device mockups without uploading to any server.' },
];

export function Carousel({
  slides = DEFAULT_SLIDES,
  autoplay = false,
  interval = 3600,
  loop = true,
  className = '',
}: CarouselProps) {
  const [[index, direction], setPage] = useState<[number, number]>([0, 0]);
  const count = slides.length;

  const go = useCallback(
    (delta: number) => {
      setPage(([curr]) => {
        const next = curr + delta;
        if (next < 0) return [loop ? count - 1 : 0, delta];
        if (next >= count) return [loop ? 0 : count - 1, delta];
        return [next, delta];
      });
    },
    [count, loop]
  );

  useEffect(() => {
    if (!autoplay || count < 2) return;
    const id = window.setInterval(() => go(1), interval);
    return () => window.clearInterval(id);
  }, [autoplay, interval, count, go]);

  const current = slides[index];

  return (
    <div className={`w-full max-w-md rounded-2xl border border-white/10 bg-[#0d0919]/85 p-6 backdrop-blur-xl ${className}`}>
      <div className="relative min-h-[132px] overflow-hidden">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={index}
            initial={{ opacity: 0, x: direction >= 0 ? 36 : -36 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction >= 0 ? -36 : 36 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-2"
          >
            <div className="font-mono text-xs text-[#b794ff]">{current.tag}</div>
            <h3 className="text-xl font-semibold tracking-tight text-white">{current.title}</h3>
            <p className="text-sm leading-relaxed text-[#a19cb8]">{current.description}</p>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Slide selector">
          {slides.map((s, i) => (
            <button
              key={s.title}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Slide ${i + 1}`}
              onClick={() => setPage([i, i > index ? 1 : -1])}
              className={`h-1.5 cursor-pointer rounded-full transition-all ${i === index ? 'w-6 bg-[#8b5cf6]' : 'w-1.5 bg-white/25 hover:bg-white/45'}`}
            />
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous slide"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-white hover:bg-white/[0.1]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next slide"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-white hover:bg-white/[0.1]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default Carousel;
