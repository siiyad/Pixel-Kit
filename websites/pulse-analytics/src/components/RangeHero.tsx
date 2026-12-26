import type { RangeKey } from '@/lib/data';

export function RangeHero({ range, onChange }: { range: RangeKey; onChange: (r: RangeKey) => void }) {
  return (
    <section className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-6 px-6 pb-8 pt-12">
      <div>
        <p className="font-mono text-xs text-emerald-400">Observability Starter · Sample Dataset</p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl">Latency &amp; edge telemetry</h1>
      </div>
      <div className="inline-flex rounded-full border border-emerald-500/20 bg-[#0a1612] p-1">
        {(['24h', '7d', '30d'] as const).map((r) => (
          <button key={r} type="button" onClick={() => onChange(r)} className={`cursor-pointer rounded-full px-3.5 py-1.5 font-mono text-xs font-medium uppercase transition ${range === r ? 'bg-emerald-500 text-[#04110b]' : 'text-emerald-100/70 hover:text-white'}`}>{r}</button>
        ))}
      </div>
    </section>
  );
}
