'use client';

import { Silk } from './pixel-kit/Silk';

export function Hero() {
  return (
    <section className="relative overflow-hidden px-6 py-28 sm:py-36">
      <div className="pointer-events-none absolute inset-0">
        <Silk color="#6d3dff" speed={0.65} scale={1.0} noiseIntensity={0.1} />
        <div className="absolute inset-0 bg-gradient-to-b from-[#060010]/30 via-transparent to-[#060010]" />
      </div>
      <div className="relative z-10 mx-auto max-w-5xl space-y-6">
        <p className="font-mono text-xs text-[#c4b5fd]">Independent Motion &amp; Product Studio</p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.04] tracking-[-0.04em] sm:text-7xl">
          Crafting digital products<br />that move with intent.
        </h1>
        <p className="max-w-xl text-base text-[#cfc9e6]">
          Partnering with engineering-led teams to design flagship web launches, interactive design systems, and crisp motion languages.
        </p>
      </div>
    </section>
  );
}
