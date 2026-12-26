'use client';

import { AlertTriangle, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import './DynamicIslandToast.css';

export type IslandState = 'idle' | 'loading' | 'success' | 'error';

export interface DynamicIslandToastProps {
  initialState?: IslandState;
  autoCycle?: boolean;
  cycleMs?: number;
  accentColor?: string;
  successColor?: string;
  errorColor?: string;
  className?: string;
}

const ORDER: IslandState[] = ['idle', 'loading', 'success', 'error'];

const STATE_LABELS: Record<IslandState, string> = {
  idle: 'Idle',
  loading: 'Loading',
  success: 'Success',
  error: 'Error',
};

export function DynamicIslandToast({
  initialState = 'idle',
  autoCycle = true,
  cycleMs = 2400,
  accentColor = '#8b5cf6',
  successColor = '#10b981',
  errorColor = '#f43f5e',
  className = '',
}: DynamicIslandToastProps) {
  const [status, setStatus] = useState<IslandState>(initialState);
  const [paused, setPaused] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!autoCycle || paused) return;
    const id = window.setInterval(() => {
      setStatus((prev) => ORDER[(ORDER.indexOf(prev) + 1) % ORDER.length]);
    }, Math.max(900, cycleMs));
    return () => window.clearInterval(id);
  }, [autoCycle, paused, cycleMs]);

  const spring = shouldReduceMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 420, damping: 30, mass: 0.75 };

  const glowColor =
    status === 'success'
      ? successColor
      : status === 'error'
        ? errorColor
        : accentColor;

  return (
    <div
      className={`pk-island-root ${className}`}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
    >
      <motion.div
        layout
        transition={spring}
        role="status"
        aria-live="polite"
        onClick={() =>
          setStatus((prev) =>
            prev === 'error'
              ? 'loading'
              : ORDER[(ORDER.indexOf(prev) + 1) % ORDER.length],
          )
        }
        style={{
          boxShadow: `0 18px 46px rgba(0,0,0,0.6), 0 0 28px ${glowColor}28`,
          borderColor: `${glowColor}44`,
        }}
        className="pk-island-pill"
      >
        <AnimatePresence mode="wait" initial={false}>
          {status === 'idle' && (
            <motion.div
              key="idle"
              layout
              initial={{ opacity: 0, scale: 0.94, filter: 'blur(4px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, scale: 0.94, filter: 'blur(4px)' }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
              className="pk-island-row pk-island-row--compact"
            >
              <span className="pk-island-dot" aria-hidden="true">
                <span
                  className="pk-island-dot-ping"
                  style={{ backgroundColor: accentColor }}
                />
                <span
                  className="pk-island-dot-core"
                  style={{ backgroundColor: accentColor }}
                />
              </span>
              <span className="pk-island-muted">Registry Ready</span>
              <Sparkles size={14} style={{ color: accentColor, opacity: 0.85 }} />
            </motion.div>
          )}

          {status === 'loading' && (
            <motion.div
              key="loading"
              layout
              initial={{ opacity: 0, scale: 0.94, filter: 'blur(4px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, scale: 0.94, filter: 'blur(4px)' }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
              className="pk-island-row"
            >
              <Loader2
                size={16}
                className="pk-island-spin"
                style={{ color: accentColor }}
              />
              <div className="pk-island-col">
                <span className="pk-island-title">Publishing shaders</span>
                <span className="pk-island-track">
                  <motion.span
                    aria-hidden="true"
                    className="pk-island-bar"
                    style={{ backgroundColor: accentColor }}
                    initial={{ x: '-100%' }}
                    animate={shouldReduceMotion ? { x: '50%' } : { x: '200%' }}
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { duration: 1.05, repeat: Infinity, ease: 'easeInOut' }
                    }
                  />
                </span>
              </div>
            </motion.div>
          )}

          {status === 'success' && (
            <motion.div
              key="success"
              layout
              initial={{ opacity: 0, scale: 0.94, filter: 'blur(4px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, scale: 0.94, filter: 'blur(4px)' }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
              className="pk-island-row"
            >
              <CheckCircle2 size={16} style={{ color: successColor, flexShrink: 0 }} />
              <span className="pk-island-title">Deployed live</span>
              <span
                className="pk-island-badge"
                style={{
                  backgroundColor: `${successColor}22`,
                  color: successColor,
                }}
              >
                2.4s
              </span>
            </motion.div>
          )}

          {status === 'error' && (
            <motion.div
              key="error"
              layout
              initial={{ opacity: 0, scale: 0.94, filter: 'blur(4px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, scale: 0.94, filter: 'blur(4px)' }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
              className="pk-island-row"
            >
              <AlertTriangle size={16} style={{ color: errorColor, flexShrink: 0 }} />
              <div className="pk-island-col">
                <span className="pk-island-title">Build interrupted</span>
                <span className="pk-island-sub">Edge timeout at step 3</span>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setStatus('loading');
                }}
                style={{
                  backgroundColor: `${errorColor}24`,
                  color: errorColor,
                  borderColor: `${errorColor}55`,
                }}
                className="pk-island-retry"
              >
                Retry
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <div className="pk-island-tabs" role="group" aria-label="Toast status">
        {ORDER.map((item) => {
          const active = status === item;
          return (
            <button
              key={item}
              type="button"
              onClick={() => setStatus(item)}
              aria-pressed={active}
              className={`pk-island-tab ${active ? 'is-active' : ''}`}
            >
              {active && (
                <motion.span
                  layoutId="island-state-pill-css"
                  transition={spring}
                  style={{
                    backgroundColor: `${glowColor}33`,
                    borderColor: `${glowColor}55`,
                  }}
                  className="pk-island-tab-bg"
                />
              )}
              <span className="pk-island-tab-label">{STATE_LABELS[item]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default DynamicIslandToast;
