'use client';

import { HyperspeedGrid } from './TS-TW';

export function HyperspeedGridDemo() {
  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-3xl border border-white/10">
      <HyperspeedGrid
        gridColor="#8b5cf6"
        accentColor="#38bdf8"
        fogColor="#060010"
        speed={1.15}
        curvature={0.35}
        intensity={1.15}
      />
    </div>
  );
}
