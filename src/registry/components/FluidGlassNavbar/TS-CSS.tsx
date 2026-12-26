'use client';

import { motion } from 'motion/react';
import { useId, useState } from 'react';
import './FluidGlassNavbar.css';

export interface FluidGlassNavbarProps {
  brand?: string;
  accentColor?: string;
  blurAmount?: number;
  showCta?: boolean;
  ctaLabel?: string;
  className?: string;
}

const LINKS = ['Overview', 'Shaders', 'Motion', 'Docs'];

export function FluidGlassNavbar({
  brand = 'pixel-kit',
  accentColor = '#8b5cf6',
  blurAmount = 20,
  showCta = true,
  ctaLabel = 'Get Started',
  className = '',
}: FluidGlassNavbarProps) {
  const [active, setActive] = useState(0);
  const id = useId();

  return (
    <div className={`pk-fluid-nav-wrap ${className}`}>
      <nav
        aria-label="Primary navigation"
        style={{ backdropFilter: `blur(${blurAmount}px)`, WebkitBackdropFilter: `blur(${blurAmount}px)` }}
        className="pk-fluid-nav"
      >
        <div
          className="pk-fluid-nav-rim"
          style={{ background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)` }}
          aria-hidden="true"
        />
        <span className="pk-fluid-nav-brand">
          <span className="pk-fluid-nav-dot" style={{ backgroundColor: accentColor, boxShadow: `0 0 12px ${accentColor}` }} />
          {brand}
        </span>
        <div className="pk-fluid-nav-links" role="tablist">
          {LINKS.map((label, idx) => {
            const isActive = active === idx;
            return (
              <button
                key={label}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActive(idx)}
                onPointerEnter={() => setActive(idx)}
                className={`pk-fluid-nav-item ${isActive ? 'is-active' : ''}`}
              >
                {isActive && (
                  <motion.span
                    layoutId={`pk-glass-pill-${id}`}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="pk-fluid-nav-pill"
                    style={{ backgroundColor: `${accentColor}40` }}
                  />
                )}
                <span className="pk-fluid-nav-label">{label}</span>
              </button>
            );
          })}
        </div>
        {showCta && (
          <button
            type="button"
            onClick={() => setActive(3)}
            style={{ backgroundColor: accentColor }}
            className="pk-fluid-nav-cta"
          >
            {ctaLabel}
          </button>
        )}
      </nav>
    </div>
  );
}

export default FluidGlassNavbar;
