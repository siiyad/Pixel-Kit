import type { TemplateSpec } from '@/lib/catalog';

/**
 * Crisp pure HTML/CSS/SVG miniature UI wireframes representing each standalone website.
 * Zero AI images, zero stock photos, instant paint on both light & dark themes.
 */
export function WebsiteMiniMockup({ tpl }: { tpl: TemplateSpec }) {
  const slug = tpl.slug;

  if (slug === 'pulse-analytics') {
    return (
      <div className="relative flex h-48 w-full flex-col justify-between overflow-hidden rounded-[14px] border border-emerald-500/20 bg-[#050b09] p-3.5 text-[#ecfdf5]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span className="font-mono text-[9.5px] font-semibold text-emerald-200">Pulse</span>
          </div>
          <div className="flex gap-1 font-mono text-[8.5px]">
            <span className="rounded bg-emerald-500 px-1.5 py-0.5 text-[#04110b] font-semibold">24H</span>
            <span className="rounded bg-white/5 px-1.5 py-0.5 text-emerald-100/60">7D</span>
            <span className="rounded bg-white/5 px-1.5 py-0.5 text-emerald-100/60">30D</span>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            ['1.42M', '+12%'],
            ['38 ms', 'p95'],
            ['99.98%', 'SLA'],
          ].map(([v, k]) => (
            <div key={k} className="rounded-[7px] border border-emerald-500/15 bg-[#091410] px-2 py-1.5">
              <div className="font-mono text-[8px] text-emerald-100/50">{k}</div>
              <div className="text-[11px] font-semibold text-white">{v}</div>
            </div>
          ))}
        </div>
        <div className="rounded-[8px] border border-emerald-500/15 bg-[#091410] px-2 pt-2">
          <svg viewBox="0 0 220 48" className="h-12 w-full" aria-hidden="true">
            <defs>
              <linearGradient id="mm-pulse" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M0,38 L22,33 L44,35 L66,26 L88,22 L110,25 L132,16 L154,19 L176,10 L198,13 L220,5 L220,48 L0,48 Z" fill="url(#mm-pulse)" />
            <path d="M0,38 L22,33 L44,35 L66,26 L88,22 L110,25 L132,16 L154,19 L176,10 L198,13 L220,5" fill="none" stroke="#34d399" strokeWidth="1.8" />
          </svg>
        </div>
      </div>
    );
  }

  if (slug === 'lumen-commerce') {
    return (
      <div className="relative flex h-48 w-full flex-col justify-between overflow-hidden rounded-[14px] border border-black/10 bg-[#f6f4ef] p-3.5 text-[#171614]">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold tracking-[-0.04em]">LUMEN</span>
          <span className="rounded-full border border-black/10 bg-white px-2 py-0.5 text-[8.5px] font-medium">Bag (1)</span>
        </div>
        <div className="grid flex-1 grid-cols-[1fr_1.15fr] items-center gap-3 py-1">
          <div className="flex h-full items-center justify-center rounded-[10px] bg-[#e9e4da]">
            <div className="flex h-20 w-14 flex-col items-center justify-between rounded-[10px] bg-[#18181b] p-2 shadow-lg">
              <div className="h-7 w-7 rounded-full border-2 border-zinc-500 bg-black/40" />
              <div className="h-4 w-4 rounded-full border border-zinc-500 bg-black/40" />
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="font-mono text-[8px] text-[#6e675c]">SERIES 01</div>
            <div className="text-[13px] font-semibold leading-tight tracking-tight">Monolith 01</div>
            <div className="text-[11px] font-semibold">$349</div>
            <div className="flex gap-1.5 pt-0.5">
              <span className="h-3 w-3 rounded-full bg-[#18181b] ring-1 ring-black ring-offset-1 ring-offset-[#f6f4ef]" />
              <span className="h-3 w-3 rounded-full bg-[#a1a1aa]" />
              <span className="h-3 w-3 rounded-full bg-[#d6c7b2]" />
            </div>
            <div className="mt-1 inline-block rounded-full bg-[#171614] px-2.5 py-1 text-[8px] font-semibold text-[#f6f4ef]">
              Add to Bag
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'chronicle-docs') {
    return (
      <div className="relative flex h-48 w-full flex-col overflow-hidden rounded-[14px] border border-sky-400/20 bg-[#070b14] p-3 text-[#e2e8f0]">
        <div className="mb-2.5 flex items-center justify-between border-b border-sky-400/15 pb-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-[3px] bg-sky-400" />
            <span className="text-[10px] font-semibold text-white">Chronicle</span>
            <span className="rounded bg-sky-500/15 px-1.5 py-0.5 font-mono text-[8px] text-sky-300">v2.4</span>
          </div>
          <div className="flex gap-1.5 font-mono text-[8px] text-slate-400">
            <span className="text-sky-300">TS</span>
            <span>cURL</span>
            <span>Py</span>
          </div>
        </div>
        <div className="grid flex-1 grid-cols-[60px_1fr] gap-2.5">
          <div className="space-y-1 text-[8px] text-slate-500">
            <div className="rounded bg-sky-500/15 px-1.5 py-0.5 text-sky-200">Index</div>
            <div className="px-1.5">Auth</div>
            <div className="px-1.5">Hooks</div>
            <div className="px-1.5">CLI</div>
          </div>
          <div className="flex flex-col justify-between gap-1.5">
            <div className="rounded-[8px] border border-sky-400/15 bg-[#0b1220] p-2 font-mono text-[8px] leading-relaxed text-sky-200/85">
              <div className="text-sky-400">await client.index.create(&#123;</div>
              <div className="pl-2">source: &apos;docs&apos;,</div>
              <div className="pl-2">incremental: true,</div>
              <div className="text-sky-400">&#125;);</div>
            </div>
            <div className="rounded-[6px] bg-emerald-500/10 px-2 py-1 font-mono text-[8px] text-emerald-300">
              202 Accepted · queued
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'kinetix-studio') {
    return (
      <div className="relative flex h-48 w-full flex-col justify-between overflow-hidden rounded-[14px] border border-white/10 bg-[#0b0714] p-3.5 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-75"
          style={{
            background:
              'radial-gradient(80% 70% at 85% 20%, rgba(124,58,237,0.55), transparent 65%), radial-gradient(60% 60% at 15% 80%, rgba(76,29,149,0.45), transparent 70%)',
          }}
        />
        <div className="relative flex items-center justify-between text-[9px]">
          <span className="font-semibold tracking-widest">KINETIX</span>
          <span className="rounded-full bg-white px-2 py-0.5 text-[7.5px] font-semibold text-[#0b0714]">Book</span>
        </div>
        <div className="relative space-y-1">
          <div className="text-[15px] font-medium leading-[1.08] tracking-[-0.03em]">
            Digital products that
            <br />
            move with intent.
          </div>
        </div>
        <div className="relative grid grid-cols-2 gap-1.5">
          <div className="h-9 rounded-[7px] border border-white/10 bg-gradient-to-br from-[#28125c] to-[#0c071b] px-2 pt-4 font-mono text-[7.5px] text-white/70">
            Helios
          </div>
          <div className="h-9 rounded-[7px] border border-white/10 bg-gradient-to-br from-[#161a42] to-[#0a0618] px-2 pt-4 font-mono text-[7.5px] text-white/70">
            Vellum
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'velvet-grid') {
    return (
      <div className="relative flex h-48 w-full flex-col justify-between overflow-hidden rounded-[14px] border border-white/10 bg-[#09090b] p-3.5 text-[#fafafa]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(70% 60% at 50% 0%, rgba(56,189,248,0.22), transparent 68%)',
          }}
        />
        <div className="relative flex items-center justify-between text-[9px]">
          <span className="font-mono font-semibold">velvet-grid</span>
          <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[7.5px] text-zinc-300">CLI v2</span>
        </div>
        <div className="relative text-center">
          <div className="text-[14px] font-medium leading-tight tracking-[-0.03em]">
            Ship resilient interfaces
          </div>
          <div className="mt-1 font-mono text-[8px] text-zinc-400">edge · zero bloat</div>
        </div>
        <div className="relative grid grid-cols-3 gap-1.5">
          {['Build', 'Trace', 'Edge'].map((l) => (
            <div key={l} className="rounded-[7px] border border-white/10 bg-[#111114] p-2">
              <div className="h-1.5 w-6 rounded bg-sky-400/50" />
              <div className="mt-1.5 text-[8px] text-zinc-300">{l}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Default: obsidian-ai
  return (
    <div className="relative flex h-48 w-full flex-col justify-between overflow-hidden rounded-[14px] border border-white/10 bg-[#080612] p-3.5 text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(75% 65% at 50% 10%, rgba(82,39,255,0.55), transparent 66%), radial-gradient(50% 50% at 85% 65%, rgba(56,189,248,0.28), transparent 70%)',
        }}
      />
      <div className="relative mx-auto flex w-full max-w-[190px] items-center justify-between rounded-full border border-white/15 bg-black/45 px-2.5 py-1 text-[8px]">
        <span className="font-semibold">Obsidian</span>
        <span className="rounded-full bg-white px-2 py-0.5 font-semibold text-black">Start</span>
      </div>
      <div className="relative text-center">
        <div className="text-[13.5px] font-medium leading-tight tracking-[-0.03em]">
          Orchestrate workflows
          <br />
          <span className="text-[#c4b5fd]">at edge speed.</span>
        </div>
      </div>
      <div className="relative grid grid-cols-2 gap-1.5">
        <div className="rounded-[7px] border border-white/12 bg-white/[0.04] p-2">
          <div className="h-1 w-8 rounded bg-violet-400/70" />
          <div className="mt-1.5 h-1.5 w-12 rounded bg-white/25" />
        </div>
        <div className="rounded-[7px] border border-white/12 bg-white/[0.04] p-2">
          <div className="h-1 w-6 rounded bg-sky-400/70" />
          <div className="mt-1.5 h-1.5 w-14 rounded bg-white/25" />
        </div>
      </div>
    </div>
  );
}
