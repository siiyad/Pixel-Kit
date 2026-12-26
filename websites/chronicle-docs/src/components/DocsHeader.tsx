import { BookOpen } from 'lucide-react';

export function DocsHeader({ version, setVersion }: { version: string; setVersion: (v: string) => void }) {
  return (
    <header className="sticky top-0 z-30 border-b border-sky-400/15 bg-[#070b14]/90 px-6 py-3.5 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <BookOpen className="h-4 w-4 text-sky-400" />
          <span className="font-[family-name:var(--font-display)] text-sm font-bold text-white">Chronicle</span>
          <select value={version} onChange={(e) => setVersion(e.target.value)} className="rounded-full border border-sky-400/25 bg-[#0c1424] px-2.5 py-0.5 font-mono text-[11px] text-sky-300">
            <option value="v2.4">v2.4</option><option value="v2.3">v2.3</option><option value="v1.9">v1.9</option>
          </select>
        </div>
        <nav className="hidden gap-6 text-xs text-slate-400 sm:flex"><span className="text-white">Quickstart</span><span>API Reference</span><span>Changelog</span></nav>
      </div>
    </header>
  );
}
