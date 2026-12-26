'use client';

import { ThreadsFlow } from './TS-TW';

export function ThreadsFlowDemo() {
  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-3xl border border-white/10">
      <ThreadsFlow
        primaryColor="#8b5cf6"
        secondaryColor="#38bdf8"
        amplitude={1.0}
        frequency={1.1}
        speed={0.9}
        repulsion={0.9}
      />
    </div>
  );
}
