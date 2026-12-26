'use client';

import { Filter } from 'lucide-react';
import { useMemo, useState } from 'react';
import { EVENTS } from '@/lib/data';

export function EventTable() {
  const [level, setLevel] = useState<'all' | 'ok' | 'warn'>('all');
  const [region, setRegion] = useState('all');
  const rows = useMemo(() => EVENTS.filter((e) => (level === 'all' || e.level === level) && (region === 'all' || e.region === region)), [level, region]);
  return (
    <section className="mx-auto max-w-6xl px-6 pb-16 pt-2">
      <div className="overflow-hidden rounded-3xl border border-emerald-500/15 bg-[#091410]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-500/15 px-6 py-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-white"><Filter className="h-4 w-4 text-emerald-400" /> Event Stream</div>
          <div className="flex items-center gap-2">
            {(['all', 'ok', 'warn'] as const).map((lvl) => (
              <button key={lvl} type="button" onClick={() => setLevel(lvl)} className={`cursor-pointer rounded-full border px-3 py-1 font-mono text-[11px] uppercase ${level === lvl ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200' : 'border-white/10 text-emerald-100/60'}`}>{lvl}</button>
            ))}
            <select value={region} onChange={(e) => setRegion(e.target.value)} className="rounded-full border border-white/12 bg-[#050b09] px-3 py-1 font-mono text-[11px] text-emerald-100">
              <option value="all">all regions</option><option value="fra1">fra1</option><option value="iad1">iad1</option><option value="sin1">sin1</option><option value="sfo1">sfo1</option><option value="lhr1">lhr1</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left font-mono text-xs">
            <thead><tr className="border-b border-emerald-500/10 text-[11px] text-emerald-100/50"><th className="px-6 py-3">Time</th><th className="px-6 py-3">Route</th><th className="px-6 py-3">Region</th><th className="px-6 py-3">Latency</th><th className="px-6 py-3">Status</th></tr></thead>
            <tbody className="divide-y divide-emerald-500/10">
              {rows.map((ev) => (
                <tr key={ev.id}><td className="px-6 py-3 text-emerald-100/60">{ev.time}</td><td className="px-6 py-3 text-white">{ev.route}</td><td className="px-6 py-3 text-emerald-300">{ev.region}</td><td className="px-6 py-3">{ev.latency}</td><td className="px-6 py-3">{ev.code}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
