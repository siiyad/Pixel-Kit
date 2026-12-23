'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import './Carousel.css';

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

export function Carousel({ slides = DEFAULT_SLIDES, autoplay = false, interval = 3600, loop = true, className = '' }: CarouselProps) {
  const [[index, direction], setPage] = useState<[number, number]>([0, 0]);
  const count = slides.length;
  const go = useCallback((delta: number) => {
    setPage(([curr]) => {
      const next = curr + delta;
      if (next < 0) return [loop ? count - 1 : 0, delta];
      if (next >= count) return [loop ? 0 : count - 1, delta];
      return [next, delta];
    });
  }, [count, loop]);

  useEffect(() => {
    if (!autoplay || count < 2) return;
    const id = window.setInterval(() => go(1), interval);
    return () => window.clearInterval(id);
  }, [autoplay, interval, count, go]);

  const current = slides[index];
  return (
    <div className={`pk-carousel ${className}`.trim()}>
      <div className="pk-carousel-stage">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={index}
            initial={{ opacity: 0, x: direction >= 0 ? 36 : -36 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction >= 0 ? -36 : 36 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="pk-carousel-tag">{current.tag}</div>
            <h3 className="pk-carousel-title">{current.title}</h3>
            <p className="pk-carousel-desc">{current.description}</p>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="pk-carousel-bar">
        <div className="pk-carousel-dots">
          {slides.map((s, i) => (
            <button
              key={s.title}
              type="button"
              aria-label={`Slide ${i + 1}`}
              onClick={() => setPage([i, i > index ? 1 : -1])}
              className={`pk-carousel-dot ${i === index ? 'is-active' : ''}`}
            />
          ))}
        </div>
        <div className="pk-carousel-arrows">
          <button type="button" onClick={() => go(-1)} aria-label="Previous slide" className="pk-carousel-arrow"><ChevronLeft size={16} /></button>
          <button type="button" onClick={() => go(1)} aria-label="Next slide" className="pk-carousel-arrow"><ChevronRight size={16} /></button>
        </div>
      </div>
    </div>
  );
}

export default Carousel;
