'use client';

import { GridScan } from './TS-TW';

export function GridScanDemo() {
  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-3xl border border-white/10">
      <GridScan
        gridColor="#5b21b6"
        scanColor="#38bdf8"
        gridScale={1.1}
        scanSpeed={1.0}
        glowIntensity={1.05}
        showReticle
      />
    </div>
  );
}
