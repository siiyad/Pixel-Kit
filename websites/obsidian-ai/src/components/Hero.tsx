'use client';

import { Aurora } from './pixel-kit/Aurora';

export function Hero() {
  return (
    <section className="relative overflow-hidden px-6 pb-24 pt-28 text-center">
      <div className="pointer-events-none absolute inset-0">
        <Aurora colorA="#5227ff" colorB="#8b5cf6" colorC="#38bdf8" speed={0.8} amplitude={0.7} />
        <div className="absolute inset-0 bg-gradient-to-b from-[#060010]/25 via-transparent to-[#060010]" />
      </div>
      <div className="relative z-10 mx-auto max-w-4xl space-y-6">
        <span className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1 text-xs text-[#ddd6fe] backdrop-blur-md">
          Static Edge Runtime · Version 2.0
        </span>
        <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.06] tracking-[-0.035em] sm:text-6xl">
          Orchestrate intelligent workflows
          <br />
          <span className="text-[#c4b5fd]">at edge speed.</span>
        </h1>
        <p className="mx-auto max-w-xl text-base text-[#c4bedb]">
          Compose, observe, and deploy deterministic model pipelines with clear audit trails and instant global rollback.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <a href="#pricing" className="rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-[#060010]">
            Start Workspace
          </a>
          <a href="#workflow" className="rounded-full border border-white/15 bg-white/[0.06] px-6 py-2.5 text-sm font-medium text-white">
            Read Workflow
          </a>
        </div>
      </div>
    </section>
  );
}
