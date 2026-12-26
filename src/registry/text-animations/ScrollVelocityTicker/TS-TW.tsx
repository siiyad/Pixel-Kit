'use client';

import {
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useVelocity,
} from 'motion/react';
import { useRef } from 'react';

export interface ScrollVelocityTickerProps {
  topText?: string;
  bottomText?: string;
  baseVelocity?: number;
  velocityFactor?: number;
  accentColor?: string;
  skewAmount?: number;
  className?: string;
}

export function ScrollVelocityTicker({
  topText = 'MOTION SYSTEMS  •  PIXEL-KIT  •  ',
  bottomText = 'WEBGL SHADERS  •  REACT PHYSICS  •  ',
  baseVelocity = 5.5,
  velocityFactor = 4.5,
  accentColor = '#a78bfa',
  skewAmount = 4,
  className = '',
}: ScrollVelocityTickerProps) {
  const prefersReduced = useReducedMotion();
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 45, stiffness: 360 });
  const topTrackRef = useRef<HTMLDivElement | null>(null);
  const bottomTrackRef = useRef<HTMLDivElement | null>(null);
  const topOffset = useMotionValue(0);
  const bottomOffset = useMotionValue(0);
  const directionRef = useRef(1);

  useAnimationFrame((_, delta) => {
    if (prefersReduced) return;
    const dt = Math.min(delta * 0.001, 0.05);
    const v = smoothVelocity.get();
    if (v < -40) directionRef.current = -1;
    else if (v > 40) directionRef.current = 1;

    const boost = (Math.abs(v) / 600) * velocityFactor;
    const move = (baseVelocity + boost) * dt * directionRef.current;

    let nextTop = (topOffset.get() - move) % 50;
    if (nextTop > 0) nextTop -= 50;
    if (nextTop <= -50) nextTop += 50;

    let nextBottom = (bottomOffset.get() + move) % 50;
    if (nextBottom > 0) nextBottom -= 50;
    if (nextBottom <= -50) nextBottom += 50;

    topOffset.set(nextTop);
    bottomOffset.set(nextBottom);

    const skew = Math.max(-skewAmount * 2.5, Math.min(skewAmount * 2.5, (v / 500) * skewAmount));
    if (topTrackRef.current) {
      topTrackRef.current.style.transform = `translate3d(${nextTop.toFixed(3)}%, 0, 0) skewX(${(-skew).toFixed(2)}deg)`;
    }
    if (bottomTrackRef.current) {
      bottomTrackRef.current.style.transform = `translate3d(${nextBottom.toFixed(3)}%, 0, 0) skewX(${skew.toFixed(2)}deg)`;
    }
  });

  const repeatedTop = topText.repeat(6);
  const repeatedBottom = bottomText.repeat(6);

  return (
    <div
      className={`relative flex w-full flex-col justify-center gap-3 overflow-hidden py-6 select-none ${className}`}
      aria-label={`${topText} ${bottomText}`}
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#090612] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#090612] to-transparent" />

      <div className="overflow-hidden whitespace-nowrap" aria-hidden="true">
        <div
          ref={topTrackRef}
          className="inline-flex whitespace-nowrap font-[family-name:var(--font-display)] text-4xl font-extrabold uppercase tracking-[-0.03em] text-white will-change-transform sm:text-6xl"
        >
          <span>{repeatedTop}</span>
          <span>{repeatedTop}</span>
        </div>
      </div>

      <div className="overflow-hidden whitespace-nowrap" aria-hidden="true">
        <div
          ref={bottomTrackRef}
          className="inline-flex whitespace-nowrap font-[family-name:var(--font-display)] text-4xl font-extrabold uppercase tracking-[-0.03em] will-change-transform sm:text-6xl"
          style={{
            color: 'transparent',
            WebkitTextStroke: `1.5px ${accentColor}`,
          }}
        >
          <span>{repeatedBottom}</span>
          <span>{repeatedBottom}</span>
        </div>
      </div>
    </div>
  );
}

export default ScrollVelocityTicker;
