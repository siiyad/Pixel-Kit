'use client';

import { Download, ExternalLink, Monitor, ScanEye, Smartphone, Tablet } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { TemplateSpec } from '@/lib/catalog';
import { CopyButton } from './CopyButton';

type Viewport = 'desktop' | 'tablet' | 'mobile';

function generateSectionCode(template: TemplateSpec, sectionId: string): string {
  const section = template.sections.find((s) => s.id === sectionId) ?? template.sections[0];
  return `// ${template.name} — ${section.label}
// Extracted via Pixel-Kit X-Ray Section Copy

export function ${section.label.replace(/\s+/g, '')}Section() {
  return (
    <section
      id="${section.id}"
      className="relative w-full bg-[#060010] px-6 py-20 text-white"
    >
      <div className="mx-auto max-w-6xl">
        <h2 className="text-3xl font-bold tracking-tight">${section.label}</h2>
        <p className="mt-3 max-w-2xl text-sm text-[#a19cb8]">
          ${section.summary}
        </p>
      </div>
    </section>
  );
}`;
}

export function TemplateDetailClient({ template }: { template: TemplateSpec }) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [viewport, setViewport] = useState<Viewport>('desktop');
  const [xray, setXray] = useState(false);
  const [selectedId, setSelectedId] = useState(template.sections[1]?.id ?? template.sections[0].id);

  const selectedSection = useMemo(
    () => template.sections.find((s) => s.id === selectedId) ?? template.sections[0],
    [template.sections, selectedId]
  );

  const sectionCode = useMemo(() => generateSectionCode(template, selectedId), [template, selectedId]);
  const sectionPrompt = `Recreate the "${selectedSection.label}" section from the Pixel-Kit "${template.name}" template.\nSummary: ${selectedSection.summary}\nPalette: obsidian #060010 canvas, glass card rgba(15,12,26,0.72), border rgba(255,255,255,0.1), accent ${template.accent}.`;

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.data && typeof e.data === 'object' && e.data.type === 'pk-xray-select') {
        setSelectedId(String(e.data.sectionId));
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  const toggleXray = () => {
    const next = !xray;
    setXray(next);
    iframeRef.current?.contentWindow?.postMessage({ type: 'pk-xray-toggle', enabled: next }, '*');
  };

  const focusSection = (id: string) => {
    setSelectedId(id);
    iframeRef.current?.contentWindow?.postMessage({ type: 'pk-xray-focus', sectionId: id }, '*');
  };

  const frameWidth = viewport === 'mobile' ? '390px' : viewport === 'tablet' ? '768px' : '100%';

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-5 pb-24 pt-24 lg:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div className="max-w-2xl space-y-2">
          <div className="font-mono text-xs text-[#a78bfa]">{template.category}</div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
            {template.name}
          </h1>
          <p className="text-sm text-[#a19cb8]">{template.description}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <a href={`/preview/templates/${template.slug}`} target="_blank" rel="noreferrer" className="pk-btn-ghost !px-4 !py-2 !text-xs">
            <ExternalLink className="h-3.5 w-3.5" /> Open Full Preview
          </a>
          <a href={`/downloads/${template.slug}.zip`} download className="pk-btn-primary !px-4 !py-2 !text-xs">
            <Download className="h-3.5 w-3.5" /> Download Starter (.zip)
          </a>
        </div>
      </header>

      {/* Preview Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#0c0818]/90 p-1">
          {[
            { id: 'desktop', label: 'Desktop', icon: Monitor },
            { id: 'tablet', label: 'Tablet', icon: Tablet },
            { id: 'mobile', label: 'Mobile', icon: Smartphone },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setViewport(id as Viewport)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                viewport === id ? 'bg-white/14 text-white' : 'text-[#a19cb8] hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" /> {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={toggleXray}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium transition ${
            xray
              ? 'border-[#8b5cf6] bg-[#8b5cf6]/25 text-white'
              : 'border-white/12 bg-white/[0.04] text-[#d7d2ec] hover:border-white/24'
          }`}
        >
          <ScanEye className="h-3.5 w-3.5" />
          {xray ? 'X-Ray Active (Click any section)' : 'Enable X-Ray Section Copy'}
        </button>
      </div>

      {/* Responsive Preview Frame + X-Ray Inspector */}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex justify-center overflow-hidden rounded-3xl border border-white/12 bg-[#040008] p-3">
          <iframe
            ref={iframeRef}
            title={`${template.name} preview`}
            src={`/preview/templates/${template.slug}`}
            style={{ width: frameWidth }}
            className="h-[620px] rounded-2xl border border-white/10 bg-[#060010] transition-[width] duration-300"
          />
        </div>

        <aside className="pk-glass flex h-fit flex-col gap-4 rounded-3xl p-5">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-base font-semibold text-white">X-Ray Sections</h2>
            <p className="mt-1 text-xs text-[#a19cb8]">Select any section to copy standalone TSX or an AI build prompt.</p>
          </div>
          <div className="space-y-1.5">
            {template.sections.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => focusSection(sec.id)}
                className={`w-full cursor-pointer rounded-xl border px-3 py-2 text-left text-xs transition ${
                  sec.id === selectedId
                    ? 'border-[#8b5cf6] bg-[#8b5cf6]/18 text-white'
                    : 'border-white/10 bg-white/[0.02] text-[#c7c1df] hover:border-white/20'
                }`}
              >
                <div className="font-semibold">{sec.label}</div>
                <div className="mt-0.5 text-[11px] text-[#a19cb8]">{sec.summary}</div>
              </button>
            ))}
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#080412]">
            <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
              <span className="font-mono text-[11px] text-[#a19cb8]">{selectedSection.label}</span>
              <CopyButton text={sectionCode} label="Copy TSX" />
            </div>
            <pre className="max-h-48 overflow-auto p-3 font-mono text-[11px] leading-relaxed text-[#e6e1f7]">
              <code>{sectionCode}</code>
            </pre>
          </div>
          <CopyButton text={sectionPrompt} label="Copy Section AI Prompt" className="w-full justify-center py-2" />
        </aside>
      </div>
    </div>
  );
}
