import { ArrowRight, Download } from 'lucide-react';
import Link from 'next/link';
import { TEMPLATES } from '@/lib/catalog';

export const metadata = {
  title: 'Templates — Pixel-Kit',
  description: 'Two original multi-section websites built on Pixel-Kit with X-Ray section copy and ZIP starter downloads.',
};

export default function TemplatesPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-12 px-6 pb-28 pt-32">
      <header className="max-w-2xl space-y-3">
        <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
          Full website templates
        </h1>
        <p className="text-base leading-relaxed text-[#a19cb8]">
          Complete multi-section starter sites hosted on isolated preview routes. Inspect responsive breakpoints, copy standalone sections with X-Ray mode, or download a starter ZIP.
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        {TEMPLATES.map((tpl) => (
          <article key={tpl.slug} className="pk-glass-card flex flex-col justify-between overflow-hidden rounded-3xl">
            <div className="relative h-56 overflow-hidden border-b border-white/10 bg-gradient-to-br from-[#1b0e3e] via-[#0e0a20] to-[#060010] p-6">
              <div className="flex h-full flex-col justify-between rounded-2xl border border-white/12 bg-[#07040f]/75 p-5 backdrop-blur">
                <span className="font-mono text-[11px] text-[#c4b5fd]">{tpl.category}</span>
                <div>
                  <div className="font-[family-name:var(--font-display)] text-2xl font-bold text-white">{tpl.name}</div>
                  <div className="mt-1 text-xs text-[#a19cb8]">{tpl.sections.length} X-Ray sections included</div>
                </div>
              </div>
            </div>
            <div className="space-y-4 p-6">
              <p className="text-sm leading-relaxed text-[#a19cb8]">{tpl.description}</p>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Link href={`/templates/${tpl.slug}`} className="pk-btn-primary !px-4 !py-2 !text-xs">
                  Inspect &amp; X-Ray <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <a href={`/downloads/${tpl.slug}.zip`} download className="pk-btn-ghost !px-4 !py-2 !text-xs">
                  <Download className="h-3.5 w-3.5" /> Starter .zip
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
