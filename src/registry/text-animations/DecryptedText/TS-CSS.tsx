'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import './DecryptedText.css';

export interface DecryptedTextProps {
  text: string;
  speed?: number;
  sequential?: boolean;
  animateOnHover?: boolean;
  characters?: string;
  className?: string;
}

export function DecryptedText({
  text,
  speed = 42,
  sequential = true,
  animateOnHover = true,
  characters = 'ABCDEF0123456789#/*+',
  className = '',
}: DecryptedTextProps) {
  const [display, setDisplay] = useState(text);
  const timerRef = useRef<number | null>(null);
  const pool = characters.length > 0 ? characters : '01';

  const stop = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const runScramble = useCallback(() => {
    stop();
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(text);
      return;
    }

    let frame = 0;
    const totalFrames = sequential ? text.length : 14;

    timerRef.current = window.setInterval(() => {
      frame += 1;
      const next = text
        .split('')
        .map((char, idx) => {
          if (char === ' ') return ' ';
          if (sequential) {
            if (idx < frame) return char;
          } else if (frame >= totalFrames) {
            return char;
          }
          return pool[(idx * 7 + frame * 3 + Math.floor(Math.random() * pool.length)) % pool.length];
        })
        .join('');

      setDisplay(next);

      if (frame >= totalFrames) {
        stop();
        setDisplay(text);
      }
    }, speed);
  }, [text, speed, sequential, pool, stop]);

  useEffect(() => {
    const startId = window.setTimeout(runScramble, 0);
    return () => {
      window.clearTimeout(startId);
      stop();
    };
  }, [runScramble, stop]);

  return (
    <span
      className={`pk-decrypted-text ${className}`.trim()}
      aria-label={text}
      onMouseEnter={animateOnHover ? runScramble : undefined}
      onFocus={animateOnHover ? runScramble : undefined}
      tabIndex={animateOnHover ? 0 : undefined}
    >
      <span aria-hidden="true">{display}</span>
    </span>
  );
}

export default DecryptedText;
