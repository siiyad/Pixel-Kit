import { Activity, Radio } from 'lucide-react';

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-emerald-500/15 bg-[#050b09]/90 px-6 py-4 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
            <Activity className="h-4 w-4" />
          </span>
          <span className="font-[family-name:var(--font-display)] text-sm font-bold tracking-tight">Pulse</span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] text-emerald-300">
          <Radio className="h-3 w-3" /> Demo Stream
        </span>
      </div>
    </header>
  );
}
