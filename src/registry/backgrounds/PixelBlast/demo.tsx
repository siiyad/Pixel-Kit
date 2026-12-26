'use client';

import { PixelBlast } from './TS-TW';

export function PixelBlastDemo() {
  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-3xl border border-white/10">
      <PixelBlast
        baseColor="#31107a"
        accentColor="#8b5cf6"
        blastColor="#38bdf8"
        pixelSize={18}
        speed={1.0}
        blastRadius={1.1}
      />
    </div>
  );
}
