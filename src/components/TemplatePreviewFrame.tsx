'use client';

import { ArrowRight, Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { GENERATED_TEMPLATE_PAGES } from '@/generated/templates-index';
import { ChronicleDocsPreview } from './previews/ChronicleDocsPreview';
import { LumenCommercePreview } from './previews/LumenCommercePreview';
import { PulseAnalyticsPreview } from './previews/PulseAnalyticsPreview';
import { RegistryPreview } from './RegistryPreview';

interface TemplatePreviewProps {
  slug: string;
}

export function TemplatePreviewFrame({ slug }: TemplatePreviewProps) {
  const [xray, setXray] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [annual, setAnnual] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const raf = params.get('xray') === '1' ? window.requestAnimationFrame(() => setXray(true)) : 0;

    const onMsg = (e: MessageEvent) => {
      if (e.data && typeof e.data === 'object' && e.data.type === 'pk-xray-toggle') {
        setXray(Boolean(e.data.enabled));
      }
      if (e.data && typeof e.data === 'object' && e.data.type === 'pk-xray-focus') {
        setSelectedId(String(e.data.sectionId));
        const el = document.getElementById(`pk-sec-${e.data.sectionId}`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    window.addEventListener('message', onMsg);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('message', onMsg);
    };
  }, []);

  const pickSection = (id: string) => {
    if (!xray) return;
    setSelectedId(id);
    window.parent?.postMessage({ type: 'pk-xray-select', sectionId: id }, '*');
  };

  const xrayClass = (id: string) =>
    xray
      ? `relative cursor-pointer transition ring-2 ${
          selectedId === id ? 'ring-[#8b5cf6] ring-inset' : 'ring-white/25 hover:ring-[#8b5cf6]/80 ring-inset'
        }`
      : 'relative';

  const badge = (id: string, label: string) =>
    xray ? (
      <span className="pointer-events-none absolute left-4 top-3 z-40 rounded-full bg-[#8b5cf6] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white shadow">
        {label} ({id})
      </span>
    ) : null;

  if (slug === 'pulse-analytics') {
    return <PulseAnalyticsPreview xray={xray} selectedId={selectedId} onSelectSection={pickSection} />;
  }

  if (slug === 'lumen-commerce') {
    return <LumenCommercePreview xray={xray} selectedId={selectedId} onSelectSection={pickSection} />;
  }

  if (slug === 'chronicle-docs') {
    return <ChronicleDocsPreview xray={xray} selectedId={selectedId} onSelectSection={pickSection} />;
  }

  const GeneratedPage = GENERATED_TEMPLATE_PAGES[slug];
  if (GeneratedPage) {
    return (
      <GeneratedPage
        xray={xray}
        selectedId={selectedId}
        onSelectSection={pickSection}
      />
    );
  }

  if (slug === 'kinetix-studio') {
    return (
      <div className="min-h-screen bg-[#060010] text-white">
        <header id="pk-sec-navbar" onClick={() => pickSection('navbar')} className={`${xrayClass('navbar')} sticky top-0 z-30 border-b border-white/10 bg-[#060010]/85 px-6 py-4 backdrop-blur-xl`}>
          {badge('navbar', 'Studio Header')}
          <div className="mx-auto flex max-w-6xl items-center justify-between">
            <span className="font-[family-name:var(--font-display)] text-base font-bold tracking-tight">KINETIX</span>
            <nav className="hidden gap-6 text-xs text-[#a19cb8] sm:flex">
              <span>Work</span>
              <span>Disciplines</span>
              <span>Process</span>
              <span>Contact</span>
            </nav>
            <button type="button" className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#060010]">
              Book a Call
            </button>
          </div>
        </header>

        <section id="pk-sec-hero" onClick={() => pickSection('hero')} className={`${xrayClass('hero')} relative overflow-hidden px-6 py-28 sm:py-36`}>
          {badge('hero', 'Silk Hero')}
          <div className="pointer-events-none absolute inset-0">
            <RegistryPreview name="Silk" props={{ color: '#6d3dff', speed: 0.65, scale: 1.0, noiseIntensity: 0.1 }} />
            <div className="absolute inset-0 bg-gradient-to-b from-[#060010]/30 via-transparent to-[#060010]" />
          </div>
          <div className="relative z-10 mx-auto max-w-5xl space-y-6">
            <p className="font-mono text-xs text-[#c4b5fd]">Independent Motion &amp; Product Studio</p>
            <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.04] tracking-[-0.04em] sm:text-7xl">
              Crafting digital products
              <br />
              that move with intent.
            </h1>
            <p className="max-w-xl text-base text-[#cfc9e6]">
              Partnering with engineering-led teams to design flagship web launches, interactive design systems, and crisp motion languages.
            </p>
          </div>
        </section>

        <section id="pk-sec-work" onClick={() => pickSection('work')} className={`${xrayClass('work')} mx-auto max-w-6xl px-6 py-20`}>
          {badge('work', 'Selected Work')}
          <div className="mb-10 flex items-end justify-between">
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight">Selected Work</h2>
            <span className="font-mono text-xs text-[#a19cb8]">04 case studies</span>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {[
              { name: 'Helios Compute', role: 'Brand & Launch Site', tone: 'from-[#28125c] to-[#0c071b]' },
              { name: 'Vellum Audio', role: 'Design System & WebGL', tone: 'from-[#161a42] to-[#0a0618]' },
              { name: 'Trace Labs', role: 'Interactive Docs Platform', tone: 'from-[#361556] to-[#0b0616]' },
              { name: 'Monolith Cloud', role: 'Product Storytelling', tone: 'from-[#1e153c] to-[#090512]' },
            ].map((item) => (
              <div key={item.name} className="group rounded-3xl border border-white/10 bg-[#0d0919] p-5 transition hover:border-[#8b5cf6]/50">
                <div className={`mb-4 flex aspect-[16/10] items-end rounded-2xl bg-gradient-to-br ${item.tone} p-5`}>
                  <span className="font-mono text-xs text-white/75">{item.role}</span>
                </div>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">{item.name}</h3>
                  <ArrowRight className="h-4 w-4 text-[#a19cb8] transition group-hover:translate-x-1 group-hover:text-white" />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="pk-sec-capabilities" onClick={() => pickSection('capabilities')} className={`${xrayClass('capabilities')} mx-auto max-w-6xl px-6 py-16`}>
          {badge('capabilities', 'Discipline Index')}
          <h2 className="mb-8 font-[family-name:var(--font-display)] text-2xl font-bold">Disciplines</h2>
          <div className="divide-y divide-white/10 border-y border-white/10">
            {[
              ['01', 'Visual Identity & Direction', 'Typography, color architecture, art direction'],
              ['02', 'Motion Systems', 'Spring choreography, shaders, interactive storytelling'],
              ['03', 'Frontend Engineering', 'Next.js static architecture, Tailwind v4, accessibility'],
            ].map(([idx, title, desc]) => (
              <div key={idx} className="grid gap-3 py-6 sm:grid-cols-[80px_1fr_1fr] sm:items-center">
                <span className="font-mono text-xs text-[#a78bfa]">{idx}</span>
                <span className="text-lg font-semibold">{title}</span>
                <span className="text-sm text-[#a19cb8]">{desc}</span>
              </div>
            ))}
          </div>
        </section>

        <section id="pk-sec-cta" onClick={() => pickSection('cta')} className={`${xrayClass('cta')} mx-auto max-w-6xl px-6 py-24`}>
          {badge('cta', 'Engagement Band')}
          <div className="rounded-3xl border border-white/12 bg-gradient-to-br from-[#1f1244] to-[#0b0718] p-12 text-center">
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight sm:text-5xl">
              Planning a launch window?
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-sm text-[#c7c1df]">
              Share your target scope and timeline to reserve a dedicated design-engineering sprint.
            </p>
            <div className="mt-7">
              <RegistryPreview name="CopyCommandPill" props={{ command: 'hello@kinetix-studio.example', prefix: '@' }} />
            </div>
          </div>
        </section>

        <footer id="pk-sec-footer" onClick={() => pickSection('footer')} className={`${xrayClass('footer')} border-t border-white/10 px-6 py-8`}>
          {badge('footer', 'Studio Footer')}
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 text-xs text-[#8d86aa]">
            <span>Kinetix Creative Studio</span>
            <span className="font-mono">Template Preview · Built with Pixel-Kit</span>
          </div>
        </footer>
      </div>
    );
  }

  // Default: Obsidian AI SaaS template
  return (
    <div className="min-h-screen bg-[#060010] text-white">
      <header id="pk-sec-navbar" onClick={() => pickSection('navbar')} className={`${xrayClass('navbar')} sticky top-4 z-30 flex justify-center px-4`}>
        {badge('navbar', 'Floating Navbar')}
        <div className="flex w-full max-w-4xl items-center justify-between rounded-full border border-white/12 bg-[#0d0919]/85 px-4 py-2 backdrop-blur-xl">
          <span className="font-[family-name:var(--font-display)] text-sm font-bold tracking-tight">Obsidian AI</span>
          <nav className="hidden gap-6 text-xs text-[#a19cb8] sm:flex">
            <span>Platform</span>
            <span>Workflow</span>
            <span>Pricing</span>
            <span>Docs</span>
          </nav>
          <button type="button" className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#060010]">
            Get Started
          </button>
        </div>
      </header>

      <section id="pk-sec-hero" onClick={() => pickSection('hero')} className={`${xrayClass('hero')} relative overflow-hidden px-6 pb-24 pt-28 text-center`}>
        {badge('hero', 'Aurora Hero')}
        <div className="pointer-events-none absolute inset-0">
          <RegistryPreview name="Aurora" props={{ colorA: '#5227ff', colorB: '#8b5cf6', colorC: '#38bdf8', speed: 0.8, amplitude: 0.7 }} />
          <div className="absolute inset-0 bg-gradient-to-b from-[#060010]/25 via-transparent to-[#060010]" />
        </div>
        <div className="relative z-10 mx-auto max-w-4xl space-y-6">
          <span className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1 text-xs text-[#ddd6fe] backdrop-blur-md">
            Static Edge Runtime · Version 2.0
          </span>
          <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.06] tracking-[-0.035em] sm:text-6xl">
            Orchestrate intelligent workflows
            <br />
            <span className="text-[#c4b5fd]">at edge speed.</span>
          </h1>
          <p className="mx-auto max-w-xl text-base text-[#c4bedb]">
            Compose, observe, and deploy deterministic model pipelines with clear audit trails and instant global rollback.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button type="button" className="rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-[#060010]">
              Start Workspace
            </button>
            <button type="button" className="rounded-full border border-white/15 bg-white/[0.06] px-6 py-2.5 text-sm font-medium text-white">
              Read Docs
            </button>
          </div>
        </div>
      </section>

      <section id="pk-sec-bento" onClick={() => pickSection('bento')} className={`${xrayClass('bento')} mx-auto max-w-5xl px-6 py-20`}>
        {badge('bento', 'Capability Bento')}
        <div className="mb-10 text-center">
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight">Engineered for clarity</h2>
          <p className="mt-2 text-sm text-[#a19cb8]">Modular primitives built for teams shipping reliable automation.</p>
        </div>
        <div className="flex justify-center">
          <RegistryPreview name="MagicBento" props={{ glowColor: '#8b5cf6', spotlightRadius: 280, columns: 2 }} className="!max-w-4xl" />
        </div>
      </section>

      <section id="pk-sec-workflow" onClick={() => pickSection('workflow')} className={`${xrayClass('workflow')} mx-auto max-w-5xl px-6 py-16`}>
        {badge('workflow', 'Pipeline Strip')}
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ['01', 'Connect', 'Declare typed tools and prompt schemas in version control.'],
            ['02', 'Trace', 'Inspect step inputs, outputs, and latency side by side.'],
            ['03', 'Ship', 'Publish immutable static snapshots across every edge region.'],
          ].map(([step, title, desc]) => (
            <div key={step} className="rounded-2xl border border-white/10 bg-[#0d0919] p-6">
              <div className="font-mono text-xs text-[#a78bfa]">Step {step}</div>
              <h3 className="mt-2 text-lg font-semibold">{title}</h3>
              <p className="mt-1.5 text-sm text-[#a19cb8]">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="pk-sec-pricing" onClick={() => pickSection('pricing')} className={`${xrayClass('pricing')} mx-auto max-w-5xl px-6 py-20`}>
        {badge('pricing', 'Tiered Pricing')}
        <div className="mb-10 flex flex-col items-center gap-4 text-center">
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight">Simple pricing</h2>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setAnnual((v) => !v);
            }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/14 bg-white/[0.05] px-4 py-1.5 text-xs font-medium text-[#d7d2ec]"
          >
            <span>Billing cycle:</span>
            <span className="text-[#c4b5fd]">{annual ? 'Annual (Save 20%)' : 'Monthly'}</span>
          </button>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { name: 'Starter', price: annual ? '$0' : '$0', perks: ['Public docs & registry', 'Community support', 'Static edge exports'] },
            { name: 'Pro', price: annual ? '$24' : '$30', perks: ['Shared team presets', 'Priority build queue', 'Custom brand tokens'], highlight: true },
            { name: 'Scale', price: 'Custom', perks: ['Dedicated VPC deploys', 'SSO & audit exports', 'Architecture reviews'] },
          ].map((plan) => (
            <div
              key={plan.name}
              className={`rounded-3xl border p-7 ${
                plan.highlight ? 'border-[#8b5cf6] bg-[#160e2e]' : 'border-white/10 bg-[#0d0919]'
              }`}
            >
              <div className="text-sm font-semibold text-white">{plan.name}</div>
              <div className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold">{plan.price}</div>
              <ul className="mt-6 space-y-2.5 text-xs text-[#c7c1df]">
                {plan.perks.map((p) => (
                  <li key={p} className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-[#a78bfa]" /> {p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <footer id="pk-sec-footer" onClick={() => pickSection('footer')} className={`${xrayClass('footer')} border-t border-white/10 px-6 py-10`}>
        {badge('footer', 'Minimal Footer')}
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 text-xs text-[#8d86aa]">
          <span>Obsidian AI · Starter Template</span>
          <span className="font-mono">Built with Pixel-Kit</span>
        </div>
      </footer>
    </div>
  );
}
