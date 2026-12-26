'use client';

import { motion } from 'motion/react';
import { RegistryPreview } from '@/components/RegistryPreview';
import type { SectionProps } from './Navbar';

export function Hero({ xray = false, selectedId = null, onSelectSection = () => {} }: SectionProps) {
  const secId = 'hero';
  const label = 'Hero';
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
      id="pk-sec-hero"
      onClick={pick}
      className={`relative w-full overflow-hidden px-5 py-24 sm:px-6 sm:py-32 lg:py-36 ${ring}`}
      style={{ backgroundColor: '#09090b' }}
    >
      {badge}
      <div className="pointer-events-none absolute inset-0">
        <RegistryPreview name="VelvetAurora" props={{"colorA":"#18181c","colorB":"#334155","colorC":"#38bdf8","speed":0.9,"scale":1.3,"noiseIntensity":0.16,"interactive":true}} />
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(180deg, #09090b44 0%, #09090b66 55%, #09090b 100%)' }}
        />
      </div>
      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="inline-flex max-w-full items-center rounded-full border px-3.5 py-1 font-mono text-[11px]"
          style={{
            borderColor: 'rgba(255,255,255,0.10)',
            backgroundColor: '#111114cc',
            color: '#fafafa',
          }}
        >
          <span className="truncate">Composable Infrastructure · Static Edge Ready</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08 }}
          className="mt-6 font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.06] tracking-[-0.035em] sm:text-6xl"
          style={{ color: '#fafafa' }}
        >
          Ship resilient interfaces at global edge speed.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.16 }}
          className="mt-5 max-w-2xl text-sm leading-relaxed sm:text-base"
          style={{ color: '#a1a1aa' }}
        >
          A high-precision product surface built with modular sections, GPU-friendly WebGL shaders, and zero-runtime bloat.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.24 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <a
            href="#pk-sec-pricing"
            className="inline-flex items-center justify-center rounded-full px-6 py-2.5 text-sm font-semibold transition hover:opacity-90"
            style={{ backgroundColor: '#e4e4e7', color: '#09090b' }}
          >
            Start Building
          </a>
          <a
            href="#pk-sec-showcase"
            className="inline-flex items-center justify-center rounded-full border px-6 py-2.5 text-sm font-medium transition hover:bg-white/10"
            style={{ borderColor: 'rgba(255,255,255,0.10)', color: '#fafafa', backgroundColor: '#11111499' }}
          >
            Explore Docs
          </a>
        </motion.div>
      </div>
    </section>
  );
}
