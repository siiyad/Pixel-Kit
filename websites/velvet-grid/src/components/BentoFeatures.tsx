'use client';

import { motion } from 'motion/react';
import type { SectionProps } from './Navbar';

const TILES = [
  {
    code: '01',
    title: 'Deterministic Builds',
    desc: 'Every component compiles into strict TypeScript, scoped CSS, and static JSON snapshots.',
    span: 'md:col-span-2',
    bars: [78, 92, 64, 96, 84],
  },
  {
    code: '02',
    title: 'Edge Latency',
    desc: 'Pre-rendered bundles deploy globally without server cold starts.',
    span: '',
    bars: [42, 68, 86],
  },
  {
    code: '03',
    title: 'GPU Shaders',
    desc: 'DPR-capped OGL WebGL2 backgrounds clean up GPU contexts on unmount.',
    span: '',
    bars: [65, 88, 72],
  },
  {
    code: '04',
    title: 'Accessible Motion',
    desc: 'Honors reduced-motion preferences with instant keyboard focus visibility.',
    span: 'md:col-span-2',
    bars: [90, 74, 88, 95, 79],
  },
];

export function BentoFeatures({ xray = false, selectedId = null, onSelectSection = () => {} }: SectionProps) {
  const secId = 'features';
  const label = 'BentoFeatures';
  const ring = xray
    ? `cursor-pointer transition ring-2 ring-inset ${selectedId === secId ? 'ring-white/80' : 'ring-white/20 hover:ring-white/55'}`
    : '';
  const badge = xray ? (
    <span className="pointer-events-none absolute left-4 top-3 z-40 rounded-full bg-white px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#09090b] shadow">
      {label} ({secId})
    </span>
  ) : null;
  const pick = () => { if (xray) onSelectSection(secId); };

  return (
    <section
      id="pk-sec-features"
      onClick={pick}
      className={`relative w-full px-5 py-20 sm:px-6 sm:py-24 ${ring}`}
      style={{ backgroundColor: '#09090b' }}
    >
      {badge}
      <div className="mx-auto max-w-6xl space-y-12">
        <div className="max-w-2xl space-y-3">
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight sm:text-4xl" style={{ color: '#fafafa' }}>
            Modular building blocks
          </h2>
          <p className="text-sm leading-relaxed sm:text-base" style={{ color: '#a1a1aa' }}>
            Designed as independent sections you can inspect, copy, or recombine without breaking responsive layout rules.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {TILES.map((tile, idx) => (
            <motion.article
              key={tile.code}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.42, delay: idx * 0.06 }}
              className={`flex min-w-0 flex-col justify-between gap-6 rounded-3xl border p-6 ${tile.span}`}
              style={{ backgroundColor: '#111114', borderColor: 'rgba(255,255,255,0.10)' }}
            >
              <div className="space-y-2.5">
                <span className="font-mono text-xs" style={{ color: '#38bdf8' }}>{tile.code}</span>
                <h3 className="text-lg font-semibold" style={{ color: '#fafafa' }}>{tile.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: '#a1a1aa' }}>{tile.desc}</p>
              </div>
              <svg viewBox="0 0 220 48" className="h-12 w-full" aria-hidden="true">
                {tile.bars.map((pct, bIdx) => {
                  const barW = Math.floor(190 / tile.bars.length) - 8;
                  const x = 8 + bIdx * (barW + 8);
                  const h = Math.max(8, Math.round((pct / 100) * 38));
                  return (
                    <rect
                      key={bIdx}
                      x={x}
                      y={44 - h}
                      width={barW}
                      height={h}
                      rx="4"
                      fill={bIdx % 2 === 0 ? '#e4e4e7' : '#38bdf8'}
                      fillOpacity={bIdx % 2 === 0 ? 0.8 : 0.45}
                    />
                  );
                })}
              </svg>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
