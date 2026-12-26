'use client';

import { Layers, Sparkles, Terminal, Zap } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';

export interface ScrollStackCardsProps {
  accentColor?: string;
  scaleStep?: number;
  offsetStep?: number;
  dimStrength?: number;
  cardHeight?: number;
  className?: string;
}

const DEFAULT_CARDS = [
  {
    id: '01',
    title: 'Shader Foundations',
    body: 'Domain-warped WebGL2 fragment pipelines tuned for dark-glass SaaS heroes and zero banding.',
    tag: 'OGL / GLSL',
    icon: Sparkles,
  },
  {
    id: '02',
    title: 'Kinetic Typography',
    body: 'Ref-driven glyph choreography with accessible aria labels, wrapping safety, and reduced motion.',
    tag: 'MOTION',
    icon: Zap,
  },
  {
    id: '03',
    title: 'Layered Motion Decks',
    body: 'Scroll-coupled progressive scaling and depth dimming across stacked viewport cards.',
    tag: 'SCROLL',
    icon: Layers,
  },
  {
    id: '04',
    title: '4-Flavor Registry',
    body: 'Every component ships cleanly in TS-TW, JS-TW, TS-CSS, and JS-CSS with AI blueprint prompts.',
    tag: 'CLI / MCP',
    icon: Terminal,
  },
];

export function ScrollStackCards({
  accentColor = '#8b5cf6',
  scaleStep = 0.055,
  offsetStep = 14,
  dimStrength = 0.16,
  cardHeight = 190,
  className = '',
}: ScrollStackCardsProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const prefersReduced = useReducedMotion();

  const updateTransforms = useCallback(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    const maxScroll = Math.max(scroller.scrollHeight - scroller.clientHeight, 1);
    const progress = scroller.scrollTop / maxScroll;
    const total = DEFAULT_CARDS.length;
    const activeFloat = progress * (total - 1);
    setActiveIdx(Math.min(total - 1, Math.max(0, Math.round(activeFloat))));

    for (let i = 0; i < total; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;
      if (prefersReduced) {
        el.style.transform = 'none';
        el.style.opacity = '1';
        continue;
      }
      const depth = Math.max(0, activeFloat - i);
      const scale = Math.max(0.78, 1 - depth * scaleStep);
      const y = -depth * 6;
      const opacity = Math.max(0.45, 1 - depth * dimStrength);
      el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
      el.style.opacity = opacity.toFixed(2);
    }
  }, [scaleStep, dimStrength, prefersReduced]);

  useEffect(() => {
    updateTransforms();
  }, [updateTransforms]);

  const jumpTo = (idx: number) => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    const maxScroll = Math.max(scroller.scrollHeight - scroller.clientHeight, 0);
    const target = (idx / (DEFAULT_CARDS.length - 1)) * maxScroll;
    scroller.scrollTo({ top: target, behavior: 'smooth' });
  };

  return (
    <div className={`relative w-full max-w-[460px] ${className}`}>
      <div className="mb-3 flex items-center justify-between text-xs text-[#a19cb8]">
        <span>Scroll deck or select layer</span>
        <div className="flex items-center gap-1">
          {DEFAULT_CARDS.map((card, idx) => (
            <button
              key={card.id}
              type="button"
              onClick={() => jumpTo(idx)}
              className="cursor-pointer rounded-full px-2 py-0.5 font-mono text-[11px] transition"
              style={{
                backgroundColor: activeIdx === idx ? `${accentColor}33` : 'rgba(255,255,255,0.05)',
                color: activeIdx === idx ? '#ffffff' : '#a19cb8',
                border: `1px solid ${activeIdx === idx ? accentColor : 'rgba(255,255,255,0.1)'}`,
              }}
            >
              {card.id}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={scrollRef}
        onScroll={updateTransforms}
        className="relative h-[320px] w-full overflow-y-auto rounded-3xl border border-white/10 bg-[#080412]/80 px-4 pb-24 pt-4"
      >
        <div className="flex flex-col gap-6 pb-8">
          {DEFAULT_CARDS.map((card, idx) => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                style={{
                  position: 'sticky',
                  top: `${10 + idx * offsetStep}px`,
                  minHeight: `${cardHeight}px`,
                  transformOrigin: 'top center',
                  zIndex: idx + 1,
                }}
                className="flex flex-col justify-between rounded-2xl border border-white/14 bg-gradient-to-br from-[#161028] to-[#0b0718] p-6 shadow-[0_18px_50px_rgba(0,0,0,0.5)] will-change-transform"
              >
                <div className="flex items-center justify-between">
                  <div
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06]"
                    style={{ color: accentColor }}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="font-mono text-[11px] tracking-wider text-[#a19cb8]">{card.tag}</span>
                </div>
                <div className="mt-4 space-y-1.5">
                  <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-white">
                    {card.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#a19cb8]">{card.body}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default ScrollStackCards;
