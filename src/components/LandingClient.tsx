'use client';

import { ArrowRight, Code2, Download, GitBranch, Layers, Sparkles, Terminal, Wand2 } from 'lucide-react';
import Link from 'next/link';
import { CopyButton } from '@/components/CopyButton';
import { RegistryPreview } from '@/components/RegistryPreview';
import { GENERATED_COMPONENT_SUMMARIES } from '@/generated/registry-index';
import { GENERATED_WEBSITES } from '@/generated/websites-index';

const COMPONENTS_JSON = `{
  "$schema": "https://ui.shadcn.com/schema.json",
  "registries": {
    "@pixel-kit": "https://pixel-kit.pages.dev/r/{name}.json"
  }
}`;

export function LandingClient() {
  const totalComponents = GENERATED_COMPONENT_SUMMARIES.length;
  const totalVariants = totalComponents * 4;
  const totalWebsites = GENERATED_WEBSITES.length;
  const bgCount = GENERATED_COMPONENT_SUMMARIES.filter((c) => c.category === 'backgrounds').length;
  const textCount = GENERATED_COMPONENT_SUMMARIES.filter((c) => c.category === 'text-animations').length;

  return (
    <div className="relative overflow-x-clip">
      {/* FULL-BLEED INTERACTIVE HERO */}
      <section className="relative flex min-h-[92svh] items-center justify-center overflow-hidden px-6 pb-20 pt-28">
        <div className="pointer-events-none absolute inset-0">
          <RegistryPreview
            name="Silk"
            props={{ color: '#6b3dff', speed: 0.75, scale: 1.05, noiseIntensity: 0.12 }}
            className="h-full w-full"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_38%,rgba(139,92,246,0.22),transparent_72%),linear-gradient(to_bottom,rgba(6,0,16,0.45)_0%,rgba(6,0,16,0.2)_45%,rgba(6,0,16,0.98)_100%)]"
          />
        </div>

        <div className="relative z-10 mx-auto flex max-w-5xl flex-col items-center text-center">
          <Link
            href="/components"
            className="group mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-[#0e0a1d]/80 px-4 py-1.5 text-xs font-medium text-[#d7d2ec] backdrop-blur-xl transition hover:border-emerald-400/60 hover:text-white"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>MIT Open Source · {totalComponents} components · {totalWebsites} standalone websites · Zero Pro locks</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#a19cb8] transition group-hover:translate-x-0.5 group-hover:text-white" />
          </Link>

          <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.06] tracking-[-0.035em] text-white sm:text-5xl lg:text-[3.85rem]">
            Open-source React components
            <br />
            <span className="bg-gradient-to-r from-white via-[#dfd5ff] to-[#a78bfa] bg-clip-text text-transparent">
              &amp; Git-ready full websites
            </span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#b9b3cf]">
            Every animated component, shader, and complete starter website is 100% free. Copy in JS or TS, CSS or Tailwind v4, explore {totalVariants} registry variants, or clone standalone websites with a single shell command.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link href="/components" className="pk-btn-primary !px-6 !py-3 !text-sm">
              Browse {totalComponents} Components
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/templates" className="pk-btn-accent !px-6 !py-3 !text-sm">
              <GitBranch className="h-4 w-4" />
              Website Marketplace ({totalWebsites})
            </Link>
          </div>

          <div className="mt-8 flex w-full justify-center">
            <RegistryPreview
              name="CopyCommandPill"
              props={{ command: 'npx degit siiyad/Pixel-Kit/websites/obsidian-ai my-site', prefix: '$' }}
            />
          </div>
        </div>
      </section>

      {/* LIVE INTERACTIVE COMPONENT SHOWCASE BENTO */}
      <section className="mx-auto max-w-6xl px-6 py-24">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
              Components Marketplace, live on canvas
            </h2>
            <p className="mt-3 text-base text-[#a19cb8]">
              Every tile below runs the exact live registry component—hover, toggle, and click directly inside the grid. Zero paid tiers.
            </p>
          </div>
          <Link href="/components" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#c4b5fd] transition hover:text-white">
            View all {totalComponents} components
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-6">
          {/* Text animation wide */}
          <div className="pk-glass-card group flex min-h-[260px] flex-col justify-between rounded-3xl p-6 md:col-span-4">
            <div className="flex flex-1 items-center justify-center rounded-2xl border border-white/8 bg-[#07040f]/80 px-6 py-10">
              <RegistryPreview
                name="SplitText"
                props={{ text: 'Precision motion, 100% open source', splitBy: 'chars', delay: 28, duration: 0.55, yOffset: 24 }}
                className="!text-2xl sm:!text-3xl lg:!text-4xl text-white"
              />
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white">Text Animations ({textCount})</h3>
                <p className="text-xs text-[#a19cb8]">SplitText, BlurText, DecryptedText, GlitchMatrixText &amp; more</p>
              </div>
              <Link href="/docs/text-animations/split-text" className="rounded-full border border-white/12 px-3 py-1 text-xs text-[#d7d2ec] hover:border-[#8b5cf6] hover:text-white">
                Playground
              </Link>
            </div>
          </div>

          {/* Micro interactions */}
          <div className="pk-glass-card flex min-h-[260px] flex-col justify-between rounded-3xl p-6 md:col-span-2">
            <div className="flex flex-1 flex-col items-center justify-center gap-5 rounded-2xl border border-white/8 bg-[#07040f]/80 p-5">
              <RegistryPreview name="MagneticButton" props={{ label: 'Pull me', strength: 0.35, variant: 'violet' }} />
              <RegistryPreview name="ElasticToggle" props={{ label: 'Reduce blur', defaultChecked: true, accentColor: '#8b5cf6' }} />
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white">Micro Interactions</h3>
                <p className="text-xs text-[#a19cb8]">Springs &amp; tactile states</p>
              </div>
              <Link href="/docs/micro/magnetic-button" className="rounded-full border border-white/12 px-3 py-1 text-xs text-[#d7d2ec] hover:border-[#8b5cf6] hover:text-white">
                Open
              </Link>
            </div>
          </div>

          {/* Live Aurora shader */}
          <div className="pk-glass-card flex min-h-[280px] flex-col justify-between rounded-3xl p-6 md:col-span-3">
            <div className="relative h-48 overflow-hidden rounded-2xl border border-white/8">
              <RegistryPreview name="Aurora" props={{ colorA: '#5227ff', colorB: '#8b5cf6', colorC: '#38bdf8', speed: 0.9, amplitude: 0.65 }} />
              <div className="pointer-events-none absolute inset-x-4 bottom-3 flex items-center justify-between font-mono text-[11px] text-white/80">
                <span>Aurora.tsx</span>
                <span>Canvas 2D</span>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white">Shaders &amp; Backgrounds ({bgCount})</h3>
                <p className="text-xs text-[#a19cb8]">Aurora, BalatroSwirl, GalaxyVortex, Silk, VelvetAurora &amp; more</p>
              </div>
              <Link href="/tools/background-studio" className="rounded-full border border-white/12 px-3 py-1 text-xs text-[#d7d2ec] hover:border-[#8b5cf6] hover:text-white">
                Studio
              </Link>
            </div>
          </div>

          {/* Interactive deck */}
          <div className="pk-glass-card flex min-h-[280px] flex-col justify-between rounded-3xl p-6 md:col-span-3">
            <div className="flex h-48 items-center justify-center overflow-hidden rounded-2xl border border-white/8 bg-[#07040f]/80">
              <div className="scale-[0.82]">
                <RegistryPreview name="BounceCards" props={{ spread: 54, tiltStep: 7, enableHover: true }} />
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white">Interactive Cards &amp; UI</h3>
                <p className="text-xs text-[#a19cb8]">BounceCards, Dock, MagicBento, FluidGlassNavbar, Folder</p>
              </div>
              <Link href="/docs/components/bounce-cards" className="rounded-full border border-white/12 px-3 py-1 text-xs text-[#d7d2ec] hover:border-[#8b5cf6] hover:text-white">
                Open
              </Link>
            </div>
          </div>

          {/* Decrypted & Spotlight row */}
          <div className="pk-glass-card flex flex-col justify-between rounded-3xl p-6 md:col-span-3">
            <div className="flex min-h-[150px] items-center justify-center rounded-2xl border border-white/8 bg-[#07040f]/80 p-5">
              <RegistryPreview name="DecryptedText" props={{ text: 'OPEN // PIXEL-KIT', speed: 40, sequential: true, animateOnHover: true, characters: 'ABCDEF0123456789/*' }} className="!text-lg sm:!text-xl text-[#ddd6fe]" />
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs text-[#a19cb8]">Hover text to replay cipher scramble</span>
              <Link href="/docs/text-animations/decrypted-text" className="text-xs font-medium text-[#c4b5fd] hover:text-white">Inspect →</Link>
            </div>
          </div>

          <div className="pk-glass-card flex flex-col justify-between rounded-3xl p-6 md:col-span-3">
            <RegistryPreview name="SpotlightCard" props={{ spotlightColor: '#8b5cf6', radius: 240, intensity: 0.34 }} className="h-full" />
          </div>
        </div>
      </section>

      {/* WEBSITE MARKETPLACE SHOWCASE */}
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] text-emerald-300">
              <GitBranch className="h-3 w-3" /> Separate Git directory per website
            </div>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
              Websites Marketplace
            </h2>
            <p className="mt-3 text-base text-[#a19cb8]">
              Preview {totalWebsites} complete Next.js 16 websites live, inspect every source file with X-Ray mode, or clone directly from Git via <code className="font-mono text-[#c4b5fd]">degit</code>, <code className="font-mono text-[#c4b5fd]">git sparse-checkout</code>, or ZIP.
            </p>
          </div>
          <Link href="/templates" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#c4b5fd] transition hover:text-white">
            Explore all {totalWebsites} websites
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GENERATED_WEBSITES.map((site) => (
            <div key={site.slug} className="pk-glass-card flex flex-col justify-between rounded-3xl p-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-[#d7d2ec]">
                    {site.category}
                  </span>
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: site.accent }} />
                </div>
                <div>
                  <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-white">{site.name}</h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#a19cb8]">{site.tagline}</p>
                </div>
                <div className="rounded-xl border border-white/8 bg-[#080412] px-3 py-2 font-mono text-[10px] text-[#c4b5fd]">
                  {site.cloneCommands?.degit || `npx degit siiyad/Pixel-Kit/websites/${site.slug}`}
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/8 pt-3">
                <Link href={`/templates/${site.slug}`} className="text-xs font-medium text-white hover:text-[#c4b5fd]">
                  Preview &amp; Explorer →
                </Link>
                <a
                  href={`/downloads/${site.slug}.zip`}
                  download
                  className="inline-flex items-center gap-1 rounded-full border border-white/12 px-2.5 py-1 font-mono text-[10px] text-[#d7d2ec] hover:border-white/25 hover:text-white"
                >
                  <Download className="h-3 w-3" /> .zip
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* TOOLS & AGENT INTEGRATION SPOTLIGHT */}
      <section className="mx-auto max-w-6xl px-6 pb-28">
        <div className="mb-12 max-w-2xl">
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
            Browser studios &amp; agent-ready registry
          </h2>
          <p className="mt-3 text-base text-[#a19cb8]">
            Go beyond copying snippets. Tune all {bgCount} shaders, stage 3D mockups, compose landing pages, or wire your IDE directly to <code className="font-mono text-[#c4b5fd]">@pixel-kit</code>.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Link href="/tools/background-studio" className="pk-glass-card group rounded-3xl p-7">
            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl border border-[#8b5cf6]/30 bg-[#8b5cf6]/15 text-[#c4b5fd]">
              <Wand2 className="h-5 w-5" />
            </div>
            <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold text-white">Background Studio</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#a19cb8]">
              Pick any of the {bgCount} animated Pixel-Kit backdrops, tune speed, scale, and palette live, then export React TSX or a PNG snapshot.
            </p>
            <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#c4b5fd] group-hover:text-white">
              Open studio <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </div>
          </Link>

          <Link href="/tools/center-stage" className="pk-glass-card group rounded-3xl p-7">
            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl border border-[#8b5cf6]/30 bg-[#8b5cf6]/15 text-[#c4b5fd]">
              <Layers className="h-5 w-5" />
            </div>
            <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold text-white">Center Stage</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#a19cb8]">
              Drop or paste any screenshot into a browser, laptop, or phone frame with 3D perspective tilt, shadow depth, shader backdrops, and one-click PNG export.
            </p>
            <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#c4b5fd] group-hover:text-white">
              Stage screenshot <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </div>
          </Link>

          <Link href="/builder" className="pk-glass-card group rounded-3xl p-7">
            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl border border-[#8b5cf6]/30 bg-[#8b5cf6]/15 text-[#c4b5fd]">
              <Code2 className="h-5 w-5" />
            </div>
            <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold text-white">Landing Builder</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#a19cb8]">
              Reorder pre-built sections visually inside a live canvas preview, then export a complete TSX page or an AI build prompt ready for deployment.
            </p>
            <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#c4b5fd] group-hover:text-white">
              Launch builder <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </div>
          </Link>

          {/* MCP & Agent Kit card with live components.json */}
          <div className="pk-glass-card flex flex-col justify-between rounded-3xl p-7">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#8b5cf6]/30 bg-[#8b5cf6]/15 text-[#c4b5fd]">
                    <Terminal className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold text-white">MCP &amp; Agent Kit</h3>
                    <p className="text-xs text-[#a19cb8]">Drop into components.json</p>
                  </div>
                </div>
                <CopyButton text={COMPONENTS_JSON} label="Copy JSON" />
              </div>
              <pre className="overflow-x-auto rounded-2xl border border-white/10 bg-[#080412] p-4 font-mono text-xs leading-relaxed text-[#d7d2ec]">
                <code>{COMPONENTS_JSON}</code>
              </pre>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="inline-flex items-center gap-1.5 text-[#a19cb8]">
                <Sparkles className="h-3.5 w-3.5 text-[#a78bfa]" /> Cursor · Claude Code · Antigravity
              </span>
              <Link href="/docs/mcp" className="font-medium text-[#c4b5fd] hover:text-white">
                Read MCP setup →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
