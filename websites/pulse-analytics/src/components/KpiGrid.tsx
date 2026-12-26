import { ArrowUpRight, CheckCircle2, Clock, Server, ShieldCheck } from 'lucide-react';

export function KpiGrid({ requests, delta, p95, uptime, errors }: { requests: string; delta: string; p95: string; uptime: string; errors: string }) {
  const items = [
    { label: 'Total Requests', value: requests, hint: delta, icon: Server },
    { label: 'p95 Latency', value: p95, hint: 'Global median', icon: Clock },
    { label: 'Uptime SLA', value: uptime, hint: '5 edge PoPs', icon: CheckCircle2 },
    { label: 'Error Rate', value: errors, hint: 'Below threshold', icon: ShieldCheck },
  ];
  return (
    <section className="mx-auto grid max-w-6xl gap-4 px-6 py-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map(({ label, value, hint, icon: Icon }) => (
        <div key={label} className="rounded-2xl border border-emerald-500/15 bg-[#091410] p-5">
          <div className="flex items-center justify-between text-xs text-emerald-100/60"><span>{label}</span><Icon className="h-4 w-4 text-emerald-400" /></div>
          <div className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold text-white">{value}</div>
          <div className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] text-emerald-400">{hint} <ArrowUpRight className="h-3 w-3" /></div>
        </div>
      ))}
    </section>
  );
}
