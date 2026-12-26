'use client';

import { Layers, Sparkles, Terminal, Zap } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import './ScrollStackCards.css';

export interface ScrollStackCardsProps {
  accentColor?: string;
  scaleStep?: number;
  offsetStep?: number;
  dimStrength?: number;
  cardHeight?: number;
  className?: string;
}

const DEFAULT_CARDS = [
  { id: '01', title: 'Shader Foundations', body: 'Domain-warped WebGL2 fragment pipelines tuned for dark-glass SaaS heroes and zero banding.', tag: 'OGL / GLSL', icon: Sparkles },
  { id: '02', title: 'Kinetic Typography', body: 'Ref-driven glyph choreography with accessible aria labels, wrapping safety, and reduced motion.', tag: 'MOTION', icon: Zap },
  { id: '03', title: 'Layered Motion Decks', body: 'Scroll-coupled progressive scaling and depth dimming across stacked viewport cards.', tag: 'SCROLL', icon: Layers },
  { id: '04', title: '4-Flavor Registry', body: 'Every component ships cleanly in TS-TW, JS-TW, TS-CSS, and JS-CSS with AI blueprint prompts.', tag: 'CLI / MCP', icon: Terminal },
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
      el.style.transform = `translate3d(0, ${(-depth * 6).toFixed(1)}px, 0) scale(${Math.max(0.78, 1 - depth * scaleStep).toFixed(3)})`;
      el.style.opacity = Math.max(0.45, 1 - depth * dimStrength).toFixed(2);
    }
  }, [scaleStep, dimStrength, prefersReduced]);

  useEffect(() => {
    updateTransforms();
  }, [updateTransforms]);

  const jumpTo = (idx: number) => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    scroller.scrollTo({ top: (idx / (DEFAULT_CARDS.length - 1)) * Math.max(scroller.scrollHeight - scroller.clientHeight, 0), behavior: 'smooth' });
  };

  return (
    <div className={`pk-scroll-stack ${className}`}>
      <div className="pk-scroll-stack-bar">
        <span>Scroll deck or select layer</span>
        <div className="pk-scroll-stack-pills">
          {DEFAULT_CARDS.map((card, idx) => (
            <button
              key={card.id}
              type="button"
              onClick={() => jumpTo(idx)}
              className="pk-scroll-stack-pill"
              style={{
                backgroundColor: activeIdx === idx ? `${accentColor}33` : 'rgba(255,255,255,0.05)',
                color: activeIdx === idx ? '#ffffff' : '#a19cb8',
                borderColor: activeIdx === idx ? accentColor : 'rgba(255,255,255,0.1)',
              }}
            >
              {card.id}
            </button>
          ))}
        </div>
      </div>

      <div ref={scrollRef} onScroll={updateTransforms} className="pk-scroll-stack-viewport">
        <div className="pk-scroll-stack-list">
          {DEFAULT_CARDS.map((card, idx) => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                style={{ top: `${10 + idx * offsetStep}px`, minHeight: `${cardHeight}px`, zIndex: idx + 1 }}
                className="pk-scroll-stack-card"
              >
                <div className="pk-scroll-stack-head">
                  <div className="pk-scroll-stack-icon" style={{ color: accentColor }}>
                    <Icon size={16} />
                  </div>
                  <span className="pk-scroll-stack-tag">{card.tag}</span>
                </div>
                <div className="pk-scroll-stack-copy">
                  <h3>{card.title}</h3>
                  <p>{card.body}</p>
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
