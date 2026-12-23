'use client';

import { ArrowDown, ArrowUp, Code2, GripVertical, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CopyButton } from './CopyButton';

type BlockKind = 'hero' | 'logos' | 'bento' | 'pricing' | 'testimonials' | 'cta' | 'footer';

interface BuilderBlock {
  uid: string;
  kind: BlockKind;
}

const CATALOG_BLOCKS: { kind: BlockKind; label: string; summary: string }[] = [
  { kind: 'hero', label: 'Hero', summary: 'Full-width display headline, subcopy, and dual CTAs' },
  { kind: 'logos', label: 'Logo Strip', summary: 'Minimal monochrome partner slot placeholders' },
  { kind: 'bento', label: 'Bento Features', summary: 'Four-tile spotlight feature grid' },
  { kind: 'pricing', label: 'Pricing', summary: 'Three-column plan comparison matrix' },
  { kind: 'testimonials', label: 'Testimonials', summary: 'Editable customer quote slots' },
  { kind: 'cta', label: 'CTA Band', summary: 'Focused conversion banner with primary pill' },
  { kind: 'footer', label: 'Footer', summary: 'Clean compact sitemap & colophon' },
];

function blockTsx(kind: BlockKind, brand: string, headline: string, accent: string): string {
  switch (kind) {
    case 'hero':
      return `      <section className="px-6 py-24 text-center">
        <span className="inline-block rounded-full border border-white/15 px-3 py-1 text-xs text-[#c4b5fd]">${brand}</span>
        <h1 className="mx-auto mt-5 max-w-3xl text-5xl font-bold tracking-tight text-white">${headline}</h1>
        <div className="mt-7 flex justify-center gap-3">
          <button style={{ backgroundColor: '${accent}' }} className="rounded-full px-6 py-2.5 text-sm font-semibold text-white">Get Started</button>
          <button className="rounded-full border border-white/15 px-6 py-2.5 text-sm text-white">Learn More</button>
        </div>
      </section>`;
    case 'logos':
      return `      <section className="border-y border-white/10 px-6 py-10">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-6 text-center font-mono text-xs text-[#7c7696] sm:grid-cols-4">
          <span>[ Partner 01 ]</span><span>[ Partner 02 ]</span><span>[ Partner 03 ]</span><span>[ Partner 04 ]</span>
        </div>
      </section>`;
    case 'bento':
      return `      <section className="mx-auto grid max-w-5xl gap-4 px-6 py-20 md:grid-cols-2">
        {['Speed', 'Security', 'Composability', 'Edge Ready'].map((title) => (
          <div key={title} className="rounded-2xl border border-white/10 bg-[#0f0c1a]/80 p-6">
            <h3 className="text-lg font-semibold text-white">{title}</h3>
            <p className="mt-1.5 text-sm text-[#a19cb8]">Replace with your product capability summary.</p>
          </div>
        ))}
      </section>`;
    case 'pricing':
      return `      <section className="mx-auto grid max-w-5xl gap-4 px-6 py-20 md:grid-cols-3">
        {[['Starter', '$0'], ['Pro', '$29'], ['Enterprise', 'Custom']].map(([tier, price]) => (
          <div key={tier} className="rounded-2xl border border-white/10 bg-[#0f0c1a]/80 p-6">
            <div className="text-sm font-medium text-[#a19cb8]">{tier}</div>
            <div className="mt-2 text-3xl font-bold text-white">{price}</div>
          </div>
        ))}
      </section>`;
    case 'testimonials':
      return `      <section className="mx-auto grid max-w-5xl gap-4 px-6 py-20 md:grid-cols-2">
        {[1, 2].map((n) => (
          <blockquote key={n} className="rounded-2xl border border-white/10 bg-[#0f0c1a]/75 p-6 text-sm text-[#d7d2ec]">
            “Replace with a verified quote from customer #{n}.”
          </blockquote>
        ))}
      </section>`;
    case 'cta':
      return `      <section className="mx-auto max-w-4xl px-6 py-20 text-center">
        <div className="rounded-3xl border border-white/12 bg-[#140e28] p-12">
          <h2 className="text-3xl font-bold text-white">Ready to build with ${brand}?</h2>
          <button style={{ backgroundColor: '${accent}' }} className="mt-6 rounded-full px-6 py-2.5 text-sm font-semibold text-white">Launch Now</button>
        </div>
      </section>`;
    case 'footer':
      return `      <footer className="border-t border-white/10 px-6 py-8 text-center text-xs text-[#7c7696]">
        ${brand} · Built with Pixel-Kit
      </footer>`;
  }
}

export function LandingBuilder() {
  const [brand, setBrand] = useState('Acme Motion');
  const [headline, setHeadline] = useState('Build interfaces that respond like glass');
  const [accent, setAccent] = useState('#8b5cf6');
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [blocks, setBlocks] = useState<BuilderBlock[]>([
    { uid: 'b1', kind: 'hero' },
    { uid: 'b2', kind: 'logos' },
    { uid: 'b3', kind: 'bento' },
    { uid: 'b4', kind: 'cta' },
    { uid: 'b5', kind: 'footer' },
  ]);

  const addBlock = (kind: BlockKind) => {
    setBlocks((prev) => [...prev, { uid: `${kind}-${Date.now()}`, kind }]);
  };

  const removeBlock = (uid: string) => {
    setBlocks((prev) => prev.filter((b) => b.uid !== uid));
  };

  const move = (idx: number, delta: number) => {
    setBlocks((prev) => {
      const target = idx + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const fullCode = useMemo(() => {
    const body = blocks.map((b) => blockTsx(b.kind, brand, headline, accent)).join('\n\n');
    return `export default function LandingPage() {\n  return (\n    <main className="min-h-screen bg-[#060010] text-white">\n${body}\n    </main>\n  );\n}\n`;
  }, [blocks, brand, headline, accent]);

  const aiPrompt = useMemo(() => {
    const order = blocks.map((b, i) => `${i + 1}. ${b.kind}`).join('\n');
    return `Build a dark-glass landing page for "${brand}" using Pixel-Kit components.\nHero Headline: "${headline}"\nCanvas: #060010 | Glass: rgba(15,12,26,0.72) | Accent: ${accent}\n\nSection Order:\n${order}\n\nKeep zero fake metrics or invented testimonials; use clear editable slots where real customer copy belongs.`;
  }, [blocks, brand, headline, accent]);

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-5 pb-24 pt-24 lg:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
            Landing Builder
          </h1>
          <p className="mt-1.5 text-sm text-[#a19cb8]">
            Compose, drag to reorder, preview live, and export clean TSX or an AI build prompt.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <CopyButton text={fullCode} label="Export TSX" className="!px-4 !py-2 !text-xs" />
          <CopyButton text={aiPrompt} label="Copy AI Prompt" className="!border-[#8b5cf6]/50 !bg-[#8b5cf6]/20 !px-4 !py-2 !text-xs !text-white" />
        </div>
      </header>

      <div className="grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
        {/* Left Composer Palette */}
        <aside className="space-y-5">
          <div className="pk-glass space-y-3 rounded-3xl p-5">
            <h2 className="text-sm font-semibold text-white">Theme &amp; Copy</h2>
            <label className="block space-y-1 text-xs text-[#a19cb8]">
              <span>Brand Name</span>
              <input value={brand} onChange={(e) => setBrand(e.target.value)} className="w-full rounded-xl border border-white/12 bg-[#080412] px-3 py-2 text-xs text-white outline-none focus:border-[#8b5cf6]" />
            </label>
            <label className="block space-y-1 text-xs text-[#a19cb8]">
              <span>Hero Headline</span>
              <input value={headline} onChange={(e) => setHeadline(e.target.value)} className="w-full rounded-xl border border-white/12 bg-[#080412] px-3 py-2 text-xs text-white outline-none focus:border-[#8b5cf6]" />
            </label>
            <label className="block space-y-1 text-xs text-[#a19cb8]">
              <span>Accent Color</span>
              <div className="flex items-center gap-2">
                <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="h-8 w-10 rounded border border-white/15 bg-transparent" />
                <span className="font-mono text-xs text-white">{accent}</span>
              </div>
            </label>
          </div>

          <div className="pk-glass space-y-2.5 rounded-3xl p-5">
            <h2 className="text-sm font-semibold text-white">Add Section Block</h2>
            {CATALOG_BLOCKS.map((item) => (
              <button
                key={item.kind}
                type="button"
                onClick={() => addBlock(item.kind)}
                className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-left transition hover:border-[#8b5cf6]/60 hover:bg-white/[0.06]"
              >
                <div>
                  <div className="text-xs font-semibold text-white">{item.label}</div>
                  <div className="text-[11px] text-[#a19cb8]">{item.summary}</div>
                </div>
                <Plus className="h-4 w-4 shrink-0 text-[#a78bfa]" />
              </button>
            ))}
          </div>
        </aside>

        {/* Live Canvas + Export */}
        <div className="space-y-5">
          <div className="space-y-3 rounded-3xl border border-white/12 bg-[#060010] p-4 sm:p-6">
            {blocks.length === 0 ? (
              <div className="py-20 text-center text-sm text-[#a19cb8]">Add a section block from the left panel to begin assembling your page.</div>
            ) : (
              blocks.map((block, idx) => (
                <div
                  key={block.uid}
                  draggable
                  onDragStart={() => setDragIdx(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIdx === null || dragIdx === idx) return;
                    setBlocks((prev) => {
                      const next = [...prev];
                      const [moved] = next.splice(dragIdx, 1);
                      next.splice(idx, 0, moved);
                      return next;
                    });
                    setDragIdx(null);
                  }}
                  className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0d0919]/85 transition hover:border-[#8b5cf6]/60"
                >
                  <div className="flex items-center justify-between border-b border-white/8 bg-white/[0.02] px-3.5 py-2 text-xs">
                    <span className="inline-flex items-center gap-2 font-mono text-[#c4b5fd]">
                      <GripVertical className="h-3.5 w-3.5 cursor-grab text-[#7c7696]" />
                      {idx + 1}. {block.kind}
                    </span>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => move(idx, -1)} aria-label="Move section up" className="rounded p-1 text-[#a19cb8] hover:bg-white/10 hover:text-white"><ArrowUp className="h-3.5 w-3.5" /></button>
                      <button type="button" onClick={() => move(idx, 1)} aria-label="Move section down" className="rounded p-1 text-[#a19cb8] hover:bg-white/10 hover:text-white"><ArrowDown className="h-3.5 w-3.5" /></button>
                      <button type="button" onClick={() => removeBlock(block.uid)} aria-label="Remove section" className="rounded p-1 text-[#a19cb8] hover:bg-rose-500/20 hover:text-rose-300"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>

                  {/* Live Rendered Section */}
                  <div className="p-6">
                    {block.kind === 'hero' && (
                      <div className="py-8 text-center">
                        <span className="rounded-full border border-white/14 bg-white/[0.05] px-3 py-1 text-xs text-[#c4b5fd]">{brand}</span>
                        <h3 className="mx-auto mt-4 max-w-xl font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-white">{headline}</h3>
                        <div className="mt-5 flex justify-center gap-2.5">
                          <span style={{ backgroundColor: accent }} className="rounded-full px-5 py-2 text-xs font-semibold text-white">Get Started</span>
                          <span className="rounded-full border border-white/15 px-5 py-2 text-xs text-white">Learn More</span>
                        </div>
                      </div>
                    )}
                    {block.kind === 'logos' && (
                      <div className="grid grid-cols-2 gap-4 text-center font-mono text-xs text-[#7c7696] sm:grid-cols-4">
                        <span>[ Partner 01 ]</span><span>[ Partner 02 ]</span><span>[ Partner 03 ]</span><span>[ Partner 04 ]</span>
                      </div>
                    )}
                    {block.kind === 'bento' && (
                      <div className="grid gap-3 sm:grid-cols-2">
                        {['Speed', 'Security', 'Composability', 'Edge Ready'].map((t) => (
                          <div key={t} className="rounded-xl border border-white/10 bg-[#080412] p-4">
                            <div className="text-sm font-semibold text-white">{t}</div>
                            <div className="mt-1 text-xs text-[#a19cb8]">Editable capability description slot.</div>
                          </div>
                        ))}
                      </div>
                    )}
                    {block.kind === 'pricing' && (
                      <div className="grid gap-3 sm:grid-cols-3">
                        {[['Starter', '$0'], ['Pro', '$29'], ['Scale', 'Custom']].map(([tier, price]) => (
                          <div key={tier} className="rounded-xl border border-white/10 bg-[#080412] p-4">
                            <div className="text-xs text-[#a19cb8]">{tier}</div>
                            <div className="mt-1 text-2xl font-bold text-white">{price}</div>
                          </div>
                        ))}
                      </div>
                    )}
                    {block.kind === 'testimonials' && (
                      <div className="grid gap-3 sm:grid-cols-2">
                        {[1, 2].map((n) => (
                          <div key={n} className="rounded-xl border border-white/10 bg-[#080412] p-4 text-xs text-[#d7d2ec]">
                            &ldquo;Editable quote slot #{n} — swap in a real customer review.&rdquo;
                          </div>
                        ))}
                      </div>
                    )}
                    {block.kind === 'cta' && (
                      <div className="rounded-2xl border border-white/10 bg-[#140e28] p-8 text-center">
                        <div className="font-[family-name:var(--font-display)] text-2xl font-bold text-white">Ready to build with {brand}?</div>
                        <span style={{ backgroundColor: accent }} className="mt-4 inline-block rounded-full px-5 py-2 text-xs font-semibold text-white">Launch Now</span>
                      </div>
                    )}
                    {block.kind === 'footer' && (
                      <div className="text-center text-xs text-[#7c7696]">{brand} · Built with Pixel-Kit</div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#080412]">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
              <span className="inline-flex items-center gap-2 font-mono text-xs text-[#a19cb8]">
                <Code2 className="h-3.5 w-3.5 text-[#a78bfa]" /> Generated LandingPage.tsx
              </span>
              <div className="flex items-center gap-2">
                <CopyButton text={fullCode} label="Copy TSX" />
                <CopyButton text={aiPrompt} label="AI Prompt" />
              </div>
            </div>
            <pre className="max-h-72 overflow-auto p-4 font-mono text-xs leading-relaxed text-[#e6e1f7]">
              <code>{fullCode}</code>
            </pre>
            <div className="border-t border-white/8 px-4 py-2 text-[11px] text-[#7c7696] flex items-center gap-1.5">
              <Sparkles className="h-3 w-3 text-[#a78bfa]" /> Drag handles or arrow controls reorder sections cleanly for keyboard and mouse users.
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
