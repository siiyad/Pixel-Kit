'use client';

import { VelvetAurora } from './TS-TW';

export function VelvetAuroraDemo() {
  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-3xl border border-white/10">
      <VelvetAurora colorA="#4c1d95" colorB="#7c3aed" colorC="#38bdf8" speed={1.0} scale={1.35} />
    </div>
  );
}
