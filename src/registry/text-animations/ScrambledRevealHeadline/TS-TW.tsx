'use client';

import { useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useRef } from 'react';

export interface ScrambledRevealHeadlineProps {
  text?: string;
  sweep?: 'left' | 'center' | 'random';
  charset?: string;
  speed?: number;
  accentColor?: string;
  loop?: boolean;
  className?: string;
}

export function ScrambledRevealHeadline({
  text = 'DECODE THE SIGNAL',
  sweep = 'left',
  charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*',
  speed = 1.0,
  accentColor = '#38bdf8',
  loop = true,
  className = '',
}: ScrambledRevealHeadlineProps) {
  const glyphRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const prefersReduced = useReducedMotion();

  const chars = useMemo(() => Array.from(text), [text]);
  const pool = useMemo(() => (charset.length > 0 ? Array.from(charset) : ['#', '*', '0', '1']), [charset]);

  const order = useMemo(() => {
    const len = chars.length;
    const indices = Array.from({ length: len }, (_, i) => i);
    if (sweep === 'center') {
      const mid = (len - 1) / 2;
      return indices.sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid));
    }
    if (sweep === 'random') {
      // Deterministic hash shuffle so SSR and client match cleanly
      return indices.sort((a, b) => ((a * 37 + 13) % len) - ((b * 37 + 13) % len));
    }
    return indices;
  }, [chars.length, sweep]);

  useEffect(() => {
    if (prefersReduced) {
      chars.forEach((ch, idx) => {
        const el = glyphRefs.current[idx];
        if (el) {
          el.textContent = ch === ' ' ? '\u00A0' : ch;
          el.style.color = '#ffffff';
        }
      });
      return;
    }

    const rank = new Int32Array(chars.length);
    order.forEach((charIdx, r) => {
      rank[charIdx] = r;
    });

    let rafId = 0;
    let start = performance.now();
    let lastNoiseAt = 0;
    const revealDuration = Math.max(600, (chars.length * 95) / Math.max(speed, 0.3));
    const pauseDuration = 1600;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / revealDuration);
      const settledCount = progress * chars.length;
      const updateNoise = now - lastNoiseAt > Math.max(28, 52 / Math.max(speed, 0.3));
      if (updateNoise) lastNoiseAt = now;

      for (let i = 0; i < chars.length; i++) {
        const el = glyphRefs.current[i];
        if (!el) continue;
        const ch = chars[i];
        if (ch === ' ') {
          el.textContent = '\u00A0';
          continue;
        }
        if (rank[i] < settledCount) {
          el.textContent = ch;
          el.style.color = '#ffffff';
          el.style.opacity = '1';
        } else if (updateNoise || elapsed < 60) {
          const rnd = pool[Math.floor(Math.random() * pool.length)];
          el.textContent = rnd;
          el.style.color = accentColor;
          el.style.opacity = '0.82';
        }
      }

      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else if (loop && elapsed < revealDuration + pauseDuration) {
        rafId = window.requestAnimationFrame(tick);
      } else if (loop) {
        start = now;
        lastNoiseAt = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [chars, order, pool, speed, accentColor, loop, prefersReduced]);

  return (
    <div
      className={`flex min-h-[120px] w-full items-center justify-center px-4 py-6 ${className}`}
      aria-label={text}
    >
      <p
        className="flex flex-wrap items-center justify-center text-center font-mono text-2xl font-bold tracking-[0.08em] text-white sm:text-4xl lg:text-5xl"
        aria-hidden="true"
      >
        {chars.map((ch, idx) => (
          <span
            key={`${idx}-${ch}`}
            ref={(el) => {
              glyphRefs.current[idx] = el;
            }}
            className="inline-block min-w-[0.55em] text-center transition-colors duration-150"
          >
            {ch === ' ' ? '\u00A0' : ch}
          </span>
        ))}
      </p>
    </div>
  );
}

export default ScrambledRevealHeadline;
