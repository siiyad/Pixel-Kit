'use client';

import { BookOpen, Play, Terminal } from 'lucide-react';
import { useState } from 'react';
import type { PreviewSectionProps } from './PulseAnalyticsPreview';

type SdkLang = 'curl' | 'ts' | 'py';

const VERSIONS = ['v2.4', 'v2.3', 'v1.9'] as const;

const SNIPPETS: Record<SdkLang, string> = {
  curl: `curl -X POST https://api.example.dev/v2/index \\
  -H "Authorization: Bearer $API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{ "source": "docs", "incremental": true }'`,
  ts: `import { Chronicle } from '@chronicle/sdk';

const client = new Chronicle({ apiKey: process.env.API_KEY });
const job = await client.index.create({
  source: 'docs',
  incremental: true,
});`,
  py: `from chronicle import Chronicle

client = Chronicle(api_key=os.environ["API_KEY"])
job = client.index.create(
    source="docs",
    incremental=True,
)`,
};

const RELEASES = [
  { version: 'v2.4', date: '2026-12-10', tag: 'Latest', notes: 'Added streaming incremental indexing and typed webhook payloads.' },
  { version: 'v2.3', date: '2026-11-18', tag: 'Minor', notes: 'Reduced cold-start memory footprint and improved CLI diff output.' },
  { version: 'v1.9', date: '2026-10-02', tag: 'LTS', notes: 'Backported retry jitter settings and static OpenAPI 3.1 exporter.' },
];

export function ChronicleDocsPreview({ xray, selectedId, onSelectSection }: PreviewSectionProps) {
  const [version, setVersion] = useState<(typeof VERSIONS)[number]>('v2.4');
  const [lang, setLang] = useState<SdkLang>('ts');
  const [responseShown, setResponseShown] = useState(false);

  const ring = (id: string) =>
    xray
      ? `relative cursor-pointer transition ring-2 ring-inset ${
          selectedId === id ? 'ring-sky-400' : 'ring-white/20 hover:ring-sky-400/75'
        }`
      : 'relative';

  const badge = (id: string, label: string) =>
    xray ? (
      <span className="pointer-events-none absolute left-4 top-3 z-40 rounded-full bg-sky-500 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#04101a] shadow">
        {label} ({id})
      </span>
    ) : null;

  const pick = (id: string) => {
    if (xray) onSelectSection(id);
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#070b14] text-[#e2e8f0]">
      <header
        id="pk-sec-navbar"
        onClick={() => pick('navbar')}
        className={`${ring('navbar')} sticky top-0 z-30 border-b border-sky-400/15 bg-[#070b14]/90 px-6 py-3.5 backdrop-blur-xl`}
      >
        {badge('navbar', 'Docs Header')}
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BookOpen className="h-4 w-4 text-sky-400" />
            <span className="font-[family-name:var(--font-display)] text-sm font-bold text-white">Chronicle</span>
            <select
              aria-label="Documentation version"
              value={version}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => setVersion(e.target.value as (typeof VERSIONS)[number])}
              className="rounded-full border border-sky-400/25 bg-[#0c1424] px-2.5 py-0.5 font-mono text-[11px] text-sky-300 outline-none"
            >
              {VERSIONS.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <nav className="hidden gap-6 text-xs text-slate-400 sm:flex">
            <span className="text-white">Quickstart</span>
            <span>API Reference</span>
            <span>SDKs</span>
            <span>Changelog</span>
          </nav>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-12 lg:grid-cols-[200px_minmax(0,1fr)]">
        <aside id="pk-sec-sidebar" onClick={() => pick('sidebar')} className={`${ring('sidebar')} hidden space-y-5 lg:block`}>
          {badge('sidebar', 'Sidebar Nav')}
          <div>
            <div className="mb-2 text-xs font-semibold text-white">Getting Started</div>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li className="rounded-lg bg-sky-500/15 px-2.5 py-1.5 font-medium text-sky-200">Create Index</li>
              <li className="px-2.5 py-1">Authentication</li>
              <li className="px-2.5 py-1">Webhooks</li>
              <li className="px-2.5 py-1">Rate Limits</li>
            </ul>
          </div>
          <div>
            <div className="mb-2 text-xs font-semibold text-white">CLI</div>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li className="px-2.5 py-1">chronicle init</li>
              <li className="px-2.5 py-1">chronicle sync</li>
              <li className="px-2.5 py-1">chronicle diff</li>
            </ul>
          </div>
        </aside>

        <main className="space-y-10">
          <section id="pk-sec-hero" onClick={() => pick('hero')} className={ring('hero')}>
            {badge('hero', 'Endpoint Guide')}
            <p className="font-mono text-xs text-sky-400">Docs {version} · POST /v2/index</p>
            <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
              Trigger an incremental sync
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-400">
              Queue a background indexing job for your repository documentation. Switch SDK tabs below and simulate a sample API response.
            </p>
          </section>

          <section id="pk-sec-sandbox" onClick={() => pick('sandbox')} className={`${ring('sandbox')} overflow-hidden rounded-3xl border border-sky-400/20 bg-[#0b1220]`}>
            {badge('sandbox', 'API Sandbox')}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-400/15 px-5 py-3">
              <div className="inline-flex items-center gap-1 rounded-full bg-[#070b14] p-1 text-xs">
                {([
                  ['ts', 'TypeScript'],
                  ['curl', 'cURL'],
                  ['py', 'Python'],
                ] as const).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLang(k);
                    }}
                    className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] transition ${
                      lang === k ? 'bg-sky-500 text-[#04101a] font-semibold' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setResponseShown(true);
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#070b14] transition hover:bg-sky-100"
              >
                <Play className="h-3 w-3" /> Test Sample Response
              </button>
            </div>
            <pre className="overflow-x-auto p-5 font-mono text-xs leading-relaxed text-sky-100">
              <code>{SNIPPETS[lang]}</code>
            </pre>
            {responseShown && (
              <div className="border-t border-sky-400/15 bg-[#050811] px-5 py-4">
                <div className="mb-1.5 flex items-center gap-2 font-mono text-[11px] text-emerald-400">
                  <Terminal className="h-3 w-3" /> 202 Accepted · Mock Payload
                </div>
                <pre className="overflow-x-auto font-mono text-xs text-emerald-200/90">
                  <code>{`{ "jobId": "idx_84a2c", "version": "${version}", "status": "queued", "changedFiles": 12 }`}</code>
                </pre>
              </div>
            )}
          </section>

          <section id="pk-sec-changelog" onClick={() => pick('changelog')} className={`${ring('changelog')} space-y-4`}>
            {badge('changelog', 'Release Timeline')}
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-white">Changelog</h2>
            <div className="divide-y divide-white/10 rounded-3xl border border-white/10 bg-[#0b1220]">
              {RELEASES.map((rel) => (
                <div key={rel.version} className="flex flex-wrap items-start justify-between gap-3 p-5">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-sm font-semibold text-white">{rel.version}</span>
                      <span className="rounded-full border border-sky-400/25 bg-sky-500/10 px-2 py-0.5 font-mono text-[10px] text-sky-300">
                        {rel.tag}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">{rel.notes}</p>
                  </div>
                  <span className="font-mono text-[11px] text-slate-500">{rel.date}</span>
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>

      <footer id="pk-sec-footer" onClick={() => pick('footer')} className={`${ring('footer')} border-t border-white/10 px-6 py-8`}>
        {badge('footer', 'Docs Footer')}
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span>Chronicle Docs · Open-Source Documentation Template</span>
          <span className="font-mono">MIT License · Built with Pixel-Kit</span>
        </div>
      </footer>
    </div>
  );
}
