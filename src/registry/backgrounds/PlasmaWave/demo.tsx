'use client';

import { PlasmaWave } from './TS-TW';

export function PlasmaWaveDemo() {
  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-3xl border border-white/10">
      <PlasmaWave
        colorA="#31107a"
        colorB="#8b5cf6"
        colorC="#22d3ee"
        speed={1.0}
        density={1.1}
        intensity={1.05}
      />
    </div>
  );
}
