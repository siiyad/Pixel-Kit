'use client';

import { CopyCommandPill } from './pixel-kit/CopyCommandPill';

export function ContactBand() {
  return (
    <section id="contact" className="mx-auto max-w-6xl px-6 py-24">
      <div className="rounded-3xl border border-white/12 bg-gradient-to-br from-[#1f1244] to-[#0b0718] p-12 text-center">
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight sm:text-5xl">Planning a launch window?</h2>
        <p className="mx-auto mt-4 max-w-lg text-sm text-[#c7c1df]">
          Share your target scope and timeline to reserve a dedicated design-engineering sprint.
        </p>
        <div className="mt-7 flex justify-center">
          <CopyCommandPill command="hello@kinetix-studio.example" prefix="@" />
        </div>
      </div>
    </section>
  );
}
