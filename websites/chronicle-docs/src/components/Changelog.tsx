const RELEASES = [
  { version: 'v2.4', date: '2026-12-10', tag: 'Latest', notes: 'Added streaming incremental indexing and typed webhook payloads.' },
  { version: 'v2.3', date: '2026-11-18', tag: 'Minor', notes: 'Reduced cold-start memory footprint and improved CLI diff output.' },
  { version: 'v1.9', date: '2026-10-02', tag: 'LTS', notes: 'Backported retry jitter settings and static OpenAPI 3.1 exporter.' },
];

export function Changelog() {
  return (
    <section className="space-y-4">
      <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-white">Changelog</h2>
      <div className="divide-y divide-white/10 rounded-3xl border border-white/10 bg-[#0b1220]">
        {RELEASES.map((rel) => (
          <div key={rel.version} className="flex flex-wrap items-start justify-between gap-3 p-5">
            <div><span className="font-mono text-sm font-semibold text-white">{rel.version}</span> <span className="ml-2 rounded-full bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] text-sky-300">{rel.tag}</span><p className="mt-1 text-xs text-slate-400">{rel.notes}</p></div>
            <span className="font-mono text-[11px] text-slate-500">{rel.date}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
