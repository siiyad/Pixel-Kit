'use client';

import { PrismRefraction } from './TS-TW';

export function PrismRefractionDemo() {
  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-3xl border border-white/10">
      <PrismRefraction
        primaryColor="#8b5cf6"
        secondaryColor="#38bdf8"
        accentColor="#f472b6"
        dispersion={0.85}
        speed={0.9}
        intensity={1.1}
      />
    </div>
  );
}
