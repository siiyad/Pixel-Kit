'use client';

import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { useRef, useState } from 'react';
import './SpringRangeSlider.css';

export interface SpringRangeSliderProps {
  label?: string;
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: number;
  accentColor?: string;
  elasticity?: number;
  className?: string;
}

function snapValue(val: number, min: number, max: number, step: number) {
  const safeStep = Math.max(0.01, step);
  const clamped = Math.min(max, Math.max(min, val));
  const snapped = Math.round((clamped - min) / safeStep) * safeStep + min;
  return Number(Math.min(max, Math.max(min, snapped)).toFixed(2));
}

export function SpringRangeSlider({
  label = 'Shader Intensity',
  min = 0,
  max = 100,
  step = 1,
  defaultValue = 62,
  accentColor = '#8b5cf6',
  elasticity = 1.2,
  className = '',
}: SpringRangeSliderProps) {
  const safeMax = Math.max(min + 1, max);
  const [rawValue, setRawValue] = useState(defaultValue);
  const [dragging, setDragging] = useState(false);
  const [focused, setFocused] = useState(false);
  const [origin, setOrigin] = useState<'left' | 'right'>('left');
  const trackRef = useRef<HTMLDivElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const value = snapValue(rawValue, min, safeMax, step);
  const percent = ((value - min) / (safeMax - min)) * 100;

  const stretchX = useMotionValue(1);
  const shiftX = useMotionValue(0);
  const smoothScaleX = useSpring(stretchX, { stiffness: 420, damping: 24, mass: 0.55 });
  const smoothShiftX = useSpring(shiftX, { stiffness: 420, damping: 24, mass: 0.55 });

  const updateFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;

    const rawRatio = (clientX - rect.left) / rect.width;
    const clampedRatio = Math.min(1, Math.max(0, rawRatio));
    setRawValue(snapValue(min + clampedRatio * (safeMax - min), min, safeMax, step));

    if (shouldReduceMotion) {
      stretchX.set(1);
      shiftX.set(0);
      return;
    }

    if (rawRatio < 0) {
      const over = Math.min(1, Math.abs(rawRatio) * 1.8);
      const px = Math.tanh(over) * 24 * elasticity;
      setOrigin('right');
      stretchX.set(1 + px / rect.width);
      shiftX.set(-px * 0.42);
    } else if (rawRatio > 1) {
      const over = Math.min(1, (rawRatio - 1) * 1.8);
      const px = Math.tanh(over) * 24 * elasticity;
      setOrigin('left');
      stretchX.set(1 + px / rect.width);
      shiftX.set(px * 0.42);
    } else {
      stretchX.set(1);
      shiftX.set(0);
    }
  };

  const resetElastic = () => {
    setDragging(false);
    stretchX.set(1);
    shiftX.set(0);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const largeStep = Math.max(step, (safeMax - min) / 10);
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      setRawValue(snapValue(value + step, min, safeMax, step));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      setRawValue(snapValue(value - step, min, safeMax, step));
    } else if (e.key === 'PageUp') {
      e.preventDefault();
      setRawValue(snapValue(value + largeStep, min, safeMax, step));
    } else if (e.key === 'PageDown') {
      e.preventDefault();
      setRawValue(snapValue(value - largeStep, min, safeMax, step));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setRawValue(min);
    } else if (e.key === 'End') {
      e.preventDefault();
      setRawValue(safeMax);
    }
  };

  return (
    <div className={`pk-spring-slider ${className}`}>
      <div className="pk-spring-slider-head">
        <span className="pk-spring-slider-label">{label}</span>
        <span className="pk-spring-slider-readout" style={{ color: accentColor }}>
          {value}
        </span>
      </div>

      <motion.div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={safeMax}
        aria-valuenow={value}
        onKeyDown={onKeyDown}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setDragging(true);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (!dragging) return;
          updateFromClientX(e.clientX);
        }}
        onPointerUp={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
          resetElastic();
        }}
        onPointerCancel={resetElastic}
        style={{
          scaleX: shouldReduceMotion ? 1 : smoothScaleX,
          x: shouldReduceMotion ? 0 : smoothShiftX,
          transformOrigin: origin === 'left' ? 'left center' : 'right center',
        }}
        className="pk-spring-slider-control"
      >
        <div className="pk-spring-slider-track">
          <div
            aria-hidden="true"
            className="pk-spring-slider-fill"
            style={{
              width: `${percent}%`,
              background: `linear-gradient(90deg, ${accentColor}99 0%, ${accentColor} 100%)`,
              boxShadow: `0 0 18px ${accentColor}77`,
            }}
          />
          <div aria-hidden="true" className="pk-spring-slider-ticks">
            {[0, 1, 2, 3, 4].map((tick) => (
              <span key={tick} className="pk-spring-slider-tick" />
            ))}
          </div>
        </div>

        <motion.div
          aria-hidden="true"
          style={{ left: `${percent}%`, borderColor: accentColor }}
          animate={{ scale: dragging ? 1.18 : 1 }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { type: 'spring', stiffness: 520, damping: 28 }
          }
          className="pk-spring-slider-thumb"
        >
          <motion.span
            initial={false}
            animate={{
              opacity: dragging || focused ? 1 : 0,
              y: dragging || focused ? -34 : -22,
              scale: dragging || focused ? 1 : 0.85,
            }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { type: 'spring', stiffness: 480, damping: 28 }
            }
            style={{ borderColor: `${accentColor}66` }}
            className="pk-spring-slider-tooltip"
          >
            {value}
          </motion.span>
        </motion.div>
      </motion.div>

      <div className="pk-spring-slider-foot">
        <span>{min}</span>
        <span>Drag past edges to stretch</span>
        <span>{safeMax}</span>
      </div>
    </div>
  );
}

export default SpringRangeSlider;
