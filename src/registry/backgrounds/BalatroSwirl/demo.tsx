'use client';

import { BalatroSwirl } from './TS-TW';

export function BalatroSwirlDemo() {
  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-3xl border border-white/10">
      <BalatroSwirl
        colorA="#7c3aed"
        colorB="#ec4899"
        colorC="#0f0728"
        speed={0.95}
        swirlTorque={1.4}
        contrast={1.65}
      />
    </div>
  );
}
