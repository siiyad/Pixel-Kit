'use client';

import { RotateCcw } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './FallingWordPhysics.css';

export interface FallingWordPhysicsProps {
  text?: string;
  gravity?: number;
  bounciness?: number;
  accentColor?: string;
  trigger?: 'click' | 'hover' | 'auto';
  fontSize?: number;
  className?: string;
}

interface BodyState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  w: number;
  h: number;
  baseX: number;
  baseY: number;
}

export function FallingWordPhysics({
  text = 'Break gravity with kinetic typography',
  gravity = 1.0,
  bounciness = 0.68,
  accentColor = '#8b5cf6',
  trigger = 'click',
  fontSize = 30,
  className = '',
}: FallingWordPhysicsProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const bodiesRef = useRef<BodyState[]>([]);
  const [shattered, setShattered] = useState(false);
  const prefersReduced = useReducedMotion();

  const words = useMemo(() => text.trim().split(/\s+/).filter(Boolean), [text]);

  const resetWords = useCallback(() => {
    setShattered(false);
    bodiesRef.current = [];
    for (const el of wordRefs.current) {
      if (el) el.style.transform = 'translate3d(0px, 0px, 0px) rotate(0deg)';
    }
  }, []);

  const shatter = useCallback(() => {
    const stage = stageRef.current;
    if (!stage || prefersReduced) return;
    const stageRect = stage.getBoundingClientRect();

    if (!shattered) {
      bodiesRef.current = wordRefs.current.map((el) => {
        if (!el) return { x: 0, y: 0, vx: 0, vy: 0, rot: 0, vr: 0, w: 40, h: 28, baseX: 0, baseY: 0 };
        const rect = el.getBoundingClientRect();
        return {
          x: 0,
          y: 0,
          vx: (Math.random() - 0.5) * 260,
          vy: -80 - Math.random() * 140,
          rot: 0,
          vr: (Math.random() - 0.5) * 240,
          w: rect.width,
          h: rect.height,
          baseX: rect.left - stageRect.left,
          baseY: rect.top - stageRect.top,
        };
      });
      setShattered(true);
    } else {
      bodiesRef.current = bodiesRef.current.map((b) => ({
        ...b,
        vy: b.vy - (260 + Math.random() * 180),
        vx: b.vx + (Math.random() - 0.5) * 220,
        vr: b.vr + (Math.random() - 0.5) * 200,
      }));
    }
  }, [shattered, prefersReduced]);

  useEffect(() => {
    if (trigger === 'auto' && !shattered && !prefersReduced) {
      const id = window.setTimeout(() => shatter(), 650);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [trigger, shattered, prefersReduced, shatter]);

  useEffect(() => {
    if (!shattered) return;
    const stage = stageRef.current;
    if (!stage) return;

    let rafId = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - last) * 0.001, 0.032);
      last = now;
      const wStage = stage.clientWidth;
      const hStage = stage.clientHeight;
      const g = gravity * 980;
      const bodies = bodiesRef.current;

      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        const el = wordRefs.current[i];
        if (!el) continue;

        b.vy += g * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.rot += b.vr * dt;

        const floorMax = hStage - b.baseY - b.h - 16;
        const leftMin = 12 - b.baseX;
        const rightMax = wStage - b.baseX - b.w - 12;

        if (b.y > floorMax) {
          b.y = floorMax;
          if (Math.abs(b.vy) < 42) {
            b.vy = 0;
            b.vx *= 0.88;
            b.vr *= 0.85;
          } else {
            b.vy = -b.vy * bounciness;
            b.vx *= 0.92;
            b.vr *= 0.86;
          }
        }
        if (b.x < leftMin) {
          b.x = leftMin;
          b.vx = Math.abs(b.vx) * bounciness;
        } else if (b.x > rightMax) {
          b.x = rightMax;
          b.vx = -Math.abs(b.vx) * bounciness;
        }

        el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0px) rotate(${b.rot.toFixed(1)}deg)`;
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [shattered, gravity, bounciness]);

  return (
    <div
      ref={stageRef}
      onClick={shatter}
      onPointerEnter={() => {
        if (trigger === 'hover' && !shattered) shatter();
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          shatter();
        }
      }}
      aria-label={`${text}. Click to shatter words with gravity physics.`}
      className={`pk-falling-words ${className}`}
    >
      <div className="pk-falling-words-grid" aria-hidden="true">
        {words.map((word, idx) => (
          <span
            key={`${idx}-${word}`}
            ref={(el) => {
              wordRefs.current[idx] = el;
            }}
            className="pk-falling-word"
            style={{
              fontSize: `${fontSize}px`,
              borderColor: idx % 2 === 1 ? `${accentColor}55` : 'rgba(255,255,255,0.1)',
              color: idx % 3 === 1 ? accentColor : '#ffffff',
            }}
          >
            {word}
          </span>
        ))}
      </div>
      <div className="pk-falling-hint">{shattered ? 'Click again to bounce' : 'Click anywhere to shatter'}</div>
      {shattered && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            resetWords();
          }}
          className="pk-falling-reset"
        >
          <RotateCcw size={12} />
          Reset
        </button>
      )}
    </div>
  );
}

export default FallingWordPhysics;
