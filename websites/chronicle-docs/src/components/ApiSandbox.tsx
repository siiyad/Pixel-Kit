'use client';

import { Play, Terminal } from 'lucide-react';
import { useState } from 'react';

const SNIPPETS = {
  ts: `import { Chronicle } from '@chronicle/sdk';\nconst client = new Chronicle({ apiKey: process.env.API_KEY });\nconst job = await client.index.create({ source: 'docs', incremental: true });`,
  curl: `curl -X POST https://api.example.dev/v2/index -H "Authorization: Bearer $API_KEY" -d '{ "source": "docs", "incremental": true }'`,
  py: `from chronicle import Chronicle\nclient = Chronicle(api_key=os.environ["API_KEY"])\njob = client.index.create(source="docs", incremental=True)`,
};

export function ApiSandbox({ version }: { version: string }) {
  const [lang, setLang] = useState<'ts' | 'curl' | 'py'>('ts');
  const [shown, setShown] = useState(false);
  return (
    <section className="overflow-hidden rounded-3xl border border-sky-400/20 bg-[#0b1220]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-400/15 px-5 py-3">
        <div className="inline-flex gap-1 rounded-full bg-[#070b14] p-1 font-mono text-[11px]">
          {(['ts', 'curl', 'py'] as const).map((k) => (
            <button key={k} type="button" onClick={() => setLang(k)} className={`cursor-pointer rounded-full px-3 py-1 ${lang === k ? 'bg-sky-500 text-[#04101a] font-semibold' : 'text-slate-400'}`}>{k}</button>
          ))}
        </div>
        <button type="button" onClick={() => setShown(true)} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#070b14]"><Play className="h-3 w-3" /> Test Response</button>
      </div>
      <pre className="overflow-x-auto p-5 font-mono text-xs text-sky-100"><code>{SNIPPETS[lang]}</code></pre>
      {shown && (
        <div className="border-t border-sky-400/15 bg-[#050811] px-5 py-4 font-mono text-xs text-emerald-300">
          <div className="mb-1 flex items-center gap-2 text-[11px]"><Terminal className="h-3 w-3" /> 202 Accepted</div>
          {JSON.stringify({ jobId: 'idx_84a2c', version, status: 'queued', changedFiles: 12 })}
        </div>
      )}
    </section>
  );
}
