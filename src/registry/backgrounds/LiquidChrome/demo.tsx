'use client';

import { LiquidChrome } from './TS-TW';

export function LiquidChromeDemo() {
  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-3xl border border-white/10">
      <LiquidChrome
        baseColor="#120d21"
        highlightColor="#e2def8"
        accentColor="#8b5cf6"
        speed={0.85}
        viscosity={1.25}
        rippleStrength={0.85}
      />
    </div>
  );
}
