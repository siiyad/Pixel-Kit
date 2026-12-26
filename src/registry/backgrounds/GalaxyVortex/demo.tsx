'use client';

import { GalaxyVortex } from './TS-TW';

export function GalaxyVortexDemo() {
  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-3xl border border-white/10">
      <GalaxyVortex
        coreColor="#f5f3ff"
        armColor="#7c3aed"
        dustColor="#38bdf8"
        speed={0.9}
        starDensity={1.1}
        lensStrength={0.75}
      />
    </div>
  );
}
