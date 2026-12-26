'use client';

import { DitherNoise } from './TS-TW';

export function DitherNoiseDemo() {
  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-3xl border border-white/10">
      <DitherNoise
        darkColor="#060010"
        midColor="#5b21b6"
        accentColor="#38bdf8"
        pixelScale={3}
        speed={0.95}
        colorLevels={4}
      />
    </div>
  );
}
