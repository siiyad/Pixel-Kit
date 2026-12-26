'use client';

import { Activity, ArrowUpRight, CheckCircle2, Clock, Filter, Radio, Server, ShieldCheck } from 'lucide-react';
import { useMemo, useState } from 'react';

export interface PreviewSectionProps {
  xray: boolean;
  selectedId: string | null;
  onSelectSection: (id: string) => void;
}

type RangeKey = '24h' | '7d' | '30d';
type LogLevel = 'all' | 'ok' | 'warn';

const METRICS_BY_RANGE: Record<
  RangeKey,
  { requests: string; delta: string; p95: string; uptime: string; errors: string; points: number[] }
> = {
  '24h': {
    requests: '1.42M',
    delta: '+12.4%',
    p95: '38 ms',
    uptime: '99.98%',
    errors: '0.02%',
    points: [28, 34, 31, 46, 52, 48, 61, 58, 72, 68, 79, 84],
  },
  '7d': {
    requests: '9.84M',
    delta: '+18.2%',
    p95: '42 ms',
    uptime: '99.96%',
    errors: '0.04%',
    points: [42, 45, 51, 49, 57, 63, 60, 68, 74, 71, 82, 88],
  },
  '30d': {
    requests: '41.6M',
    delta: '+27.9%',
    p95: '44 ms',
    uptime: '99.97%',
    errors: '0.03%',
    points: [22, 31, 38, 44, 41, 54, 62, 59, 69, 77, 81, 91],
  },
};

const EVENTS = [
  { id: 'ev-1', time: '14:22:08', route: 'POST /v1/ingest', region: 'fra1', latency: '29ms', level: 'ok' as const, code: 200 },
  { id: 'ev-2', time: '14:22:05', route: 'GET /v1/streams/edge', region: 'iad1', latency: '34ms', level: 'ok' as const, code: 200 },
  { id: 'ev-3', time: '14:21:59', route: 'POST /v1/alerts/eval', region: 'sin1', latency: '112ms', level: 'warn' as const, code: 202 },
  { id: 'ev-4', time: '14:21:54', route: 'GET /v1/metrics/rollup', region: 'sfo1', latency: '41ms', level: 'ok' as const, code: 200 },
  { id: 'ev-5', time: '14:21:48', route: 'POST /v1/tokens/verify', region: 'lhr1', latency: '96ms', level: 'warn' as const, code: 429 },
  { id: 'ev-6', time: '14:21:42', route: 'GET /v1/health/nodes', region: 'fra1', latency: '19ms', level: 'ok' as const, code: 200 },
];

export function PulseAnalyticsPreview({ xray, selectedId, onSelectSection }: PreviewSectionProps) {
  const [range, setRange] = useState<RangeKey>('24h');
  const [level, setLevel] = useState<LogLevel>('all');
  const [region, setRegion] = useState<string>('all');

  const data = METRICS_BY_RANGE[range];

  const filteredEvents = useMemo(
    () =>
      EVENTS.filter((e) => (level === 'all' || e.level === level) && (region === 'all' || e.region === region)),
    [level, region]
  );

  const chartPath = useMemo(() => {
    const w = 640;
    const h = 180;
    const max = Math.max(...data.points, 100);
    const step = w / (data.points.length - 1);
    const coords = data.points.map((v, i) => [i * step, h - (v / max) * (h - 24) - 8] as const);
    const line = coords.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    const area = `${line} L${w},${h} L0,${h} Z`;
    return { line, area, coords };
  }, [data.points]);

  const ring = (id: string) =>
    xray
      ? `relative cursor-pointer transition ring-2 ring-inset ${
          selectedId === id ? 'ring-emerald-400' : 'ring-white/20 hover:ring-emerald-400/75'
        }`
      : 'relative';

  const badge = (id: string, label: string) =>
    xray ? (
      <span className="pointer-events-none absolute left-4 top-3 z-40 rounded-full bg-emerald-500 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#04110b] shadow">
        {label} ({id})
      </span>
    ) : null;

  const pick = (id: string) => {
    if (xray) onSelectSection(id);
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#050b09] text-[#ecfdf5]">
      <header
        id="pk-sec-navbar"
        onClick={() => pick('navbar')}
        className={`${ring('navbar')} sticky top-0 z-30 border-b border-emerald-500/15 bg-[#050b09]/90 px-6 py-4 backdrop-blur-xl`}
      >
        {badge('navbar', 'Telemetry Header')}
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
              <Activity className="h-4 w-4" />
            </span>
            <span className="font-[family-name:var(--font-display)] text-sm font-bold tracking-tight">Pulse</span>
          </div>
          <nav className="hidden items-center gap-6 text-xs text-emerald-100/70 sm:flex">
            <span>Overview</span>
            <span>Traces</span>
            <span>Alerts</span>
            <span>Regions</span>
          </nav>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] text-emerald-300">
            <Radio className="h-3 w-3" /> Demo Stream
          </span>
        </div>
      </header>

      <section id="pk-sec-hero" onClick={() => pick('hero')} className={`${ring('hero')} mx-auto max-w-6xl px-6 pb-8 pt-12`}>
        {badge('hero', 'Dashboard Hero')}
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-mono text-xs text-emerald-400">Observability Starter · Sample Dataset</p>
            <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
              Latency &amp; edge telemetry
            </h1>
            <p className="mt-2 max-w-xl text-sm text-emerald-100/65">
              Switch time windows and filter live event traces below to inspect how the dashboard responds in real time.
            </p>
          </div>
          <div className="inline-flex rounded-full border border-emerald-500/20 bg-[#0a1612] p-1">
            {(['24h', '7d', '30d'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setRange(r);
                }}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 font-mono text-xs font-medium uppercase transition ${
                  range === r ? 'bg-emerald-500 text-[#04110b]' : 'text-emerald-100/70 hover:text-white'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section id="pk-sec-kpis" onClick={() => pick('kpis')} className={`${ring('kpis')} mx-auto max-w-6xl px-6 py-4`}>
        {badge('kpis', 'KPI Strip')}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Total Requests', value: data.requests, hint: data.delta, icon: Server },
            { label: 'p95 Latency', value: data.p95, hint: 'Global median', icon: Clock },
            { label: 'Uptime SLA', value: data.uptime, hint: '5 edge PoPs', icon: CheckCircle2 },
            { label: 'Error Rate', value: data.errors, hint: 'Below threshold', icon: ShieldCheck },
          ].map(({ label, value, hint, icon: Icon }) => (
            <div key={label} className="rounded-2xl border border-emerald-500/15 bg-[#091410] p-5">
              <div className="flex items-center justify-between text-xs text-emerald-100/60">
                <span>{label}</span>
                <Icon className="h-4 w-4 text-emerald-400" />
              </div>
              <div className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-white">
                {value}
              </div>
              <div className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] text-emerald-400">
                {hint} <ArrowUpRight className="h-3 w-3" />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="pk-sec-chart" onClick={() => pick('chart')} className={`${ring('chart')} mx-auto max-w-6xl px-6 py-6`}>
        {badge('chart', 'Throughput Chart')}
        <div className="rounded-3xl border border-emerald-500/15 bg-[#091410] p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-white">Edge Request Throughput</h2>
              <p className="text-xs text-emerald-100/60">Normalized volume across active regions ({range.toUpperCase()})</p>
            </div>
            <span className="font-mono text-xs text-emerald-300">{data.delta} vs prior window</span>
          </div>
          <svg viewBox="0 0 640 180" className="h-48 w-full overflow-visible" role="img" aria-label="Request throughput chart">
            <defs>
              <linearGradient id="pulse-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.38" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[45, 90, 135].map((y) => (
              <line key={y} x1="0" y1={y} x2="640" y2={y} stroke="rgba(16,185,129,0.12)" strokeDasharray="4 4" />
            ))}
            <path d={chartPath.area} fill="url(#pulse-area)" />
            <path d={chartPath.line} fill="none" stroke="#34d399" strokeWidth="2.5" strokeLinejoin="round" />
            {chartPath.coords.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="3" fill="#050b09" stroke="#34d399" strokeWidth="2" />
            ))}
          </svg>
        </div>
      </section>

      <section id="pk-sec-logs" onClick={() => pick('logs')} className={`${ring('logs')} mx-auto max-w-6xl px-6 pb-16 pt-2`}>
        {badge('logs', 'Event Stream')}
        <div className="overflow-hidden rounded-3xl border border-emerald-500/15 bg-[#091410]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-500/15 px-6 py-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Filter className="h-4 w-4 text-emerald-400" /> Event Stream
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'ok', 'warn'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLevel(lvl);
                  }}
                  className={`cursor-pointer rounded-full border px-3 py-1 font-mono text-[11px] uppercase transition ${
                    level === lvl
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                      : 'border-white/10 text-emerald-100/60 hover:text-white'
                  }`}
                >
                  {lvl}
                </button>
              ))}
              <select
                aria-label="Filter region"
                value={region}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => setRegion(e.target.value)}
                className="rounded-full border border-white/12 bg-[#050b09] px-3 py-1 font-mono text-[11px] text-emerald-100 outline-none"
              >
                <option value="all">all regions</option>
                <option value="fra1">fra1</option>
                <option value="iad1">iad1</option>
                <option value="sin1">sin1</option>
                <option value="sfo1">sfo1</option>
                <option value="lhr1">lhr1</option>
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-emerald-500/10 font-mono text-[11px] text-emerald-100/50">
                  <th className="px-6 py-3 font-medium">Time</th>
                  <th className="px-6 py-3 font-medium">Route</th>
                  <th className="px-6 py-3 font-medium">Region</th>
                  <th className="px-6 py-3 font-medium">Latency</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-500/10 font-mono">
                {filteredEvents.map((ev) => (
                  <tr key={ev.id} className="hover:bg-emerald-500/[0.04]">
                    <td className="px-6 py-3 text-emerald-100/60">{ev.time}</td>
                    <td className="px-6 py-3 text-white">{ev.route}</td>
                    <td className="px-6 py-3 text-emerald-300">{ev.region}</td>
                    <td className="px-6 py-3 text-emerald-100/80">{ev.latency}</td>
                    <td className="px-6 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] ${
                          ev.level === 'ok' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {ev.code}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <footer id="pk-sec-footer" onClick={() => pick('footer')} className={`${ring('footer')} border-t border-emerald-500/15 px-6 py-8`}>
        {badge('footer', 'Telemetry Footer')}
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 text-xs text-emerald-100/50">
          <span>Pulse Analytics · Open-Source Website Template</span>
          <span className="font-mono">Sample data · Built with Pixel-Kit</span>
        </div>
      </footer>
    </div>
  );
}
