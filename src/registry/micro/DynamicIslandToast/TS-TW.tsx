'use client';

import { AlertTriangle, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';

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
      className={`flex flex-col items-center gap-5 ${className}`}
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
        className="relative inline-flex cursor-pointer items-center overflow-hidden rounded-full border bg-[#0c0817] text-white select-none"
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
              className="flex items-center gap-2.5 px-5 py-2.5 whitespace-nowrap"
            >
              <span
                className="relative flex h-2.5 w-2.5"
                aria-hidden="true"
              >
                <span
                  className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60"
                  style={{ backgroundColor: accentColor }}
                />
                <span
                  className="relative inline-flex h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: accentColor }}
                />
              </span>
              <span className="text-xs font-medium tracking-wide text-zinc-200">
                Registry Ready
              </span>
              <Sparkles
                className="h-3.5 w-3.5 opacity-80"
                style={{ color: accentColor }}
              />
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
              className="flex items-center gap-3 px-5 py-3 whitespace-nowrap"
            >
              <Loader2
                className="h-4 w-4 animate-spin"
                style={{ color: accentColor }}
              />
              <div className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-white">
                  Publishing shaders
                </span>
                <span className="h-1 w-28 overflow-hidden rounded-full bg-white/10">
                  <motion.span
                    aria-hidden="true"
                    className="block h-full w-1/2 rounded-full"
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
              className="flex items-center gap-3 px-5 py-3 whitespace-nowrap"
            >
              <CheckCircle2
                className="h-4 w-4 shrink-0"
                style={{ color: successColor }}
              />
              <span className="text-xs font-semibold text-white">
                Deployed live
              </span>
              <span
                className="rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums"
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
              className="flex items-center gap-3 px-5 py-3 whitespace-nowrap"
            >
              <AlertTriangle
                className="h-4 w-4 shrink-0"
                style={{ color: errorColor }}
              />
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-white">
                  Build interrupted
                </span>
                <span className="text-[11px] text-zinc-400">
                  Edge timeout at step 3
                </span>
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
                className="ml-1 cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-transform hover:scale-105 active:scale-95"
              >
                Retry
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <div
        className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1"
        role="group"
        aria-label="Toast status"
      >
        {ORDER.map((item) => {
          const active = status === item;
          return (
            <button
              key={item}
              type="button"
              onClick={() => setStatus(item)}
              aria-pressed={active}
              className={`relative cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                active ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="island-state-pill"
                  transition={spring}
                  style={{ backgroundColor: `${glowColor}33`, borderColor: `${glowColor}55` }}
                  className="absolute inset-0 rounded-full border"
                />
              )}
              <span className="relative z-10">{STATE_LABELS[item]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default DynamicIslandToast;
