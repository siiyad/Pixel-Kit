import { useMemo } from 'react';

export function ThroughputChart({ points, label, delta }: { points: number[]; label: string; delta: string }) {
  const { line, area, coords } = useMemo(() => {
    const w = 640, h = 180, max = Math.max(...points, 100), step = w / (points.length - 1);
    const cs = points.map((v, i) => [i * step, h - (v / max) * (h - 24) - 8] as const);
    const l = cs.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    return { line: l, area: `${l} L${w},${h} L0,${h} Z`, coords: cs };
  }, [points]);

  return (
    <section className="mx-auto max-w-6xl px-6 py-6">
      <div className="rounded-3xl border border-emerald-500/15 bg-[#091410] p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-white">Edge Request Throughput ({label})</h2>
          <span className="font-mono text-xs text-emerald-300">{delta} vs prior window</span>
        </div>
        <svg viewBox="0 0 640 180" className="h-48 w-full overflow-visible">
          <defs><linearGradient id="pa" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#10b981" stopOpacity="0.38" /><stop offset="100%" stopColor="#10b981" stopOpacity="0" /></linearGradient></defs>
          <path d={area} fill="url(#pa)" />
          <path d={line} fill="none" stroke="#34d399" strokeWidth="2.5" strokeLinejoin="round" />
          {coords.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3" fill="#050b09" stroke="#34d399" strokeWidth="2" />)}
        </svg>
      </div>
    </section>
  );
}
