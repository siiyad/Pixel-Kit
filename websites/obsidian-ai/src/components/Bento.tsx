'use client';

import { MagicBento } from './pixel-kit/MagicBento';

export function Bento() {
  return (
    <section id="bento" className="mx-auto max-w-5xl px-6 py-20">
      <div className="mb-10 text-center">
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight">Engineered for clarity</h2>
        <p className="mt-2 text-sm text-[#a19cb8]">Modular primitives built for teams shipping reliable automation.</p>
      </div>
      <div className="flex justify-center">
        <MagicBento glowColor="#8b5cf6" spotlightRadius={280} columns={2} className="!max-w-4xl" />
      </div>
    </section>
  );
}
