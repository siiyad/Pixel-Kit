'use client';

import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Bot,
  Check,
  ChevronDown,
  Code2,
  Copy,
  FolderGit2,
  Layers,
  LayoutTemplate,
  Sparkles,
  Terminal,
  Wand2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { useState } from 'react';
import { GradientWavesCanvas } from '@/components/GradientWavesCanvas';
import { HeroDotWave } from '@/components/HeroDotWave';
import { HeroInteractiveStage } from '@/components/HeroInteractiveStage';
import { usePrefs } from '@/components/PreferencesProvider';
import { useToast } from '@/components/Toast';
import { WebsiteMiniMockup } from '@/components/WebsiteMiniMockup';
import { GENERATED_COMPONENT_SUMMARIES } from '@/generated/registry-index';
import { GENERATED_WEBSITES } from '@/generated/websites-index';

const PALETTES = [
  { id: 'ember', label: 'Ember', a: '#c2410c', b: '#fdba74', speed: 0.42 },
  { id: 'lagoon', label: 'Lagoon', a: '#0e7490', b: '#a5f3fc', speed: 0.48 },
  { id: 'dusk', label: 'Dusk', a: '#6d28d9', b: '#ddd6fe', speed: 0.45 },
  { id: 'satin', label: 'Satin', a: '#52525b', b: '#f4f4f5', speed: 0.36 },
];

const CLI_TABS = [
  { id: 'terminal', label: 'Terminal', cmd: 'npx shadcn@latest add @pixel-kit/VelvetAurora-TS-TW' },
  { id: 'git', label: 'Git Website', cmd: 'npx degit siiyad/Pixel-Kit/websites/obsidian-ai my-site' },
  { id: 'claude', label: 'Claude Code', cmd: 'Install SplitText-TS-TW and Aurora-TS-TW from @pixel-kit' },
  { id: 'cursor', label: 'Cursor', cmd: 'Use /llms.txt to wire Pixel-Kit animated sections' },
] as const;

const AGENT_SNIPPETS = {
  claude: 'claude mcp add shadcn npx shadcn@latest mcp',
  cursor: '".cursor/mcp.json": { "shadcn": "npx shadcn@latest mcp" }',
  antigravity: 'Registry: https://pixel-kit.pages.dev/r/{name}.json',
} as const;

const MARQUEE_ROW_A = [
  { name: 'SplitText', cat: 'Text', href: '/docs/text-animations/split-text', kind: 'split' as const },
  { name: 'Aurora', cat: 'Shader', href: '/docs/backgrounds/aurora', kind: 'aurora' as const },
  { name: 'BounceCards', cat: 'UI', href: '/docs/components/bounce-cards', kind: 'cards' as const },
  { name: 'DecryptedText', cat: 'Text', href: '/docs/text-animations/decrypted-text', kind: 'cipher' as const },
  { name: 'OrbitalLoader', cat: 'Micro', href: '/docs/micro/orbital-loader', kind: 'loader' as const },
  { name: 'BalatroSwirl', cat: 'WebGL', href: '/docs/backgrounds/balatro-swirl', kind: 'swirl' as const },
];

const MARQUEE_ROW_B = [
  { name: 'ElasticToggle', cat: 'Micro', href: '/docs/micro/elastic-toggle', kind: 'toggle' as const },
  { name: 'RollingDigitCounter', cat: 'UI', href: '/docs/components/rolling-digit-counter', kind: 'counter' as const },
  { name: 'MagicBento', cat: 'UI', href: '/docs/components/magic-bento', kind: 'bento' as const },
  { name: 'GradientBeamText', cat: 'Text', href: '/docs/text-animations/gradient-beam-text', kind: 'beam' as const },
  { name: 'Dock', cat: 'UI', href: '/docs/components/dock', kind: 'dock' as const },
  { name: 'VelvetAurora', cat: 'WebGL', href: '/docs/backgrounds/velvet-aurora', kind: 'velvet' as const },
];

const FAQ_ITEMS = [
  {
    q: 'Is every component and website really free?',
    a: 'Yes. Pixel-Kit is 100% open source under the MIT License — all 67 animated components (268 variants) and all 6 standalone websites are free for personal and commercial use with zero Pro paywalls.',
  },
  {
    q: 'How do I download a full website using Git?',
    a: 'Every website lives in its own self-contained folder under websites/<slug>/. Use npx degit siiyad/Pixel-Kit/websites/<slug>, built-in git sparse-checkout (Bash and PowerShell commands included), or download the standalone ZIP bundle directly.',
  },
  {
    q: 'Which stacks and code variants are included?',
    a: 'Every component ships in four clean variants: TS-TW (TypeScript + Tailwind v4), TS-CSS (TypeScript + plain CSS), JS-TW, and JS-CSS. Switch once in the header Preferences menu and every doc page stays synced.',
  },
  {
    q: 'Can AI coding agents install components automatically?',
    a: 'Yes. Pixel-Kit serves a shadcn-compatible manifest at /r/registry.json, a plain-text agent index at /llms.txt, and a websites catalog at /websites/index.json built for Cursor, Claude Code, and Antigravity.',
  },
];

function MarqueeTileVisual({ kind }: { kind: string }) {
  if (kind === 'split') {
    return <span className="text-[22px] font-medium tracking-[-0.04em] text-[#fafafa]">Craft motion.</span>;
  }
  if (kind === 'cipher') {
    return <span className="font-mono text-[14px] tracking-[0.14em] text-[#d6d6dc]">PK_09 // INIT</span>;
  }
  if (kind === 'beam') {
    return (
      <span className="bg-gradient-to-r from-[#a4a4ab] via-white to-[#a4a4ab] bg-clip-text text-[22px] font-medium tracking-[-0.04em] text-transparent">
        Beam Reveal
      </span>
    );
  }
  if (kind === 'aurora') {
    return (
      <div
        className="h-full w-full"
        style={{
          background:
            'radial-gradient(80% 70% at 22% 28%, rgba(82,39,255,0.72), transparent 65%), radial-gradient(70% 70% at 80% 70%, rgba(56,189,248,0.52), transparent 68%), #0b0b0c',
        }}
      />
    );
  }
  if (kind === 'swirl') {
    return (
      <div
        className="h-full w-full"
        style={{
          background:
            'conic-gradient(from 140deg at 50% 50%, #0b0b0c, #6d28d9, #db2777, #2563eb, #0b0b0c)',
          opacity: 0.85,
        }}
      />
    );
  }
  if (kind === 'velvet') {
    return (
      <div
        className="h-full w-full"
        style={{
          background:
            'radial-gradient(70% 60% at 50% 10%, rgba(56,189,248,0.35), transparent 66%), radial-gradient(60% 60% at 20% 80%, rgba(161,161,170,0.22), transparent 70%), #09090b',
        }}
      />
    );
  }
  if (kind === 'cards') {
    return (
      <div className="flex items-center -space-x-3">
        {[-12, 0, 12].map((deg, i) => (
          <div
            key={deg}
            className="h-14 w-11 rounded-[8px] border border-white/15 bg-gradient-to-br from-[#27272e] to-[#111114] shadow-lg transition-transform duration-300 group-hover:scale-105"
            style={{ transform: `rotate(${deg}deg)`, zIndex: i }}
          />
        ))}
      </div>
    );
  }
  if (kind === 'loader') {
    return (
      <div className="relative h-10 w-10">
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-white/15 border-t-white" />
        <span className="absolute inset-2 animate-spin rounded-full border-2 border-white/10 border-b-[#a4a4ab]" style={{ animationDirection: 'reverse', animationDuration: '1.2s' }} />
      </div>
    );
  }
  if (kind === 'toggle') {
    return (
      <div className="flex h-7 w-13 items-center justify-end rounded-full bg-[#fafafa] p-1">
        <span className="h-5 w-5 rounded-full bg-[#0b0b0c]" />
      </div>
    );
  }
  if (kind === 'counter') {
    return <span className="font-mono text-[24px] font-medium tracking-[-0.04em] text-[#fafafa] tabular-nums">04,280</span>;
  }
  if (kind === 'bento') {
    return (
      <div className="grid w-36 grid-cols-3 gap-1.5">
        <div className="col-span-2 h-8 rounded-[6px] border border-white/12 bg-white/[0.05]" />
        <div className="h-8 rounded-[6px] border border-white/12 bg-white/[0.08]" />
        <div className="h-6 rounded-[6px] border border-white/12 bg-white/[0.08]" />
        <div className="col-span-2 h-6 rounded-[6px] border border-white/12 bg-white/[0.04]" />
      </div>
    );
  }
  return (
    <div className="flex items-end gap-1.5 rounded-[12px] border border-white/10 bg-[#151517] px-3 py-2">
      {[20, 26, 32, 26, 20].map((s, i) => (
        <span key={i} className="rounded-[6px] bg-white/15 transition-transform group-hover:scale-110" style={{ width: s * 0.7, height: s * 0.7 }} />
      ))}
    </div>
  );
}

export function LandingClient() {
  const { lang, style, setLang, setStyle } = usePrefs();
  const { notify } = useToast();
  const [cliTab, setCliTab] = useState<(typeof CLI_TABS)[number]['id']>('terminal');
  const [agentTab, setAgentTab] = useState<keyof typeof AGENT_SNIPPETS>('claude');
  const [copiedCli, setCopiedCli] = useState(false);
  const [palette, setPalette] = useState(PALETTES[0]);
  const [showCode, setShowCode] = useState(false);
  const [activeTool, setActiveTool] = useState<'background-studio' | 'center-stage' | 'builder'>('background-studio');
  const [studioSpeed, setStudioSpeed] = useState(0.42);
  const [studioColor, setStudioColor] = useState('#2563eb');
  const [tilt, setTilt] = useState({ rx: 6, ry: -10 });
  const [blocks, setBlocks] = useState(['Hero Section', 'Feature Bento', 'Interactive Demo', 'Pricing Grid']);
  const [openFaq, setOpenFaq] = useState<number>(0);

  const totalComponents = GENERATED_COMPONENT_SUMMARIES.length;
  const totalVariants = totalComponents * 4;
  const totalWebsites = GENERATED_WEBSITES.length;
  const bgCount = GENERATED_COMPONENT_SUMMARIES.filter((c) => c.category === 'backgrounds').length;
  const activeCli = CLI_TABS.find((t) => t.id === cliTab) ?? CLI_TABS[0];

  const copyText = async (txt: string, msg = 'Copied to clipboard') => {
    try {
      await navigator.clipboard.writeText(txt);
      notify(msg);
      return true;
    } catch {
      return false;
    }
  };

  const handleCopyCli = async () => {
    if (await copyText(activeCli.cmd, 'Command copied')) {
      setCopiedCli(true);
      window.setTimeout(() => setCopiedCli(false), 1500);
    }
  };

  const moveBlock = (index: number, delta: number) => {
    setBlocks((prev) => {
      const nextIdx = index + delta;
      if (nextIdx < 0 || nextIdx >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
  };

  return (
    <div className="relative overflow-x-clip bg-[var(--bg-body)]">
      {/* 1. HERO + DOTTED WAVE + DRAGGABLE LIVE WEBGL STAGE */}
      <section className="relative px-5 pb-16 pt-28 lg:px-7 lg:pt-36">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[680px] overflow-hidden">
          <HeroDotWave />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[var(--bg-body)] to-transparent"
          />
        </div>

        <div className="relative z-10 mx-auto flex max-w-[780px] flex-col items-center text-center">
          <Link
            href="/templates"
            className="group mb-7 inline-flex h-8 items-center gap-2 rounded-[10px] bg-[var(--bg-elevated)] pl-1 pr-3 text-[13px] font-medium text-[var(--text-primary)] ring-1 ring-[var(--inset-border)] transition hover:bg-[var(--bg-hover)]"
          >
            <span className="inline-flex h-6 items-center rounded-[6px] bg-[var(--text-primary)] px-2 text-[12px] font-semibold text-[var(--bg-body)]">
              New
            </span>
            <span>{totalWebsites} Git-Ready Websites</span>
            <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)] transition group-hover:translate-x-0.5 group-hover:text-[var(--text-primary)]" />
          </Link>

          <h1 className="max-w-[680px] text-balance font-[var(--font-sans)] text-[clamp(39px,4.15vw,54px)] font-medium leading-[1.06] tracking-[-0.042em] text-[var(--text-primary)]">
            Animated React components for memorable websites.
          </h1>

          <p className="mt-[22px] max-w-[540px] text-[17px] leading-[1.55] tracking-[-0.01em] text-[var(--text-muted)]">
            Customize{' '}
            <strong className="font-medium text-[var(--text-primary)]">{totalComponents} free React components</strong> and{' '}
            <strong className="font-medium text-[var(--text-primary)]">{totalWebsites} standalone websites</strong> in your browser.
            Copy the code or clone via Git.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
            <Link href="/components" className="rb-btn-primary h-11 px-5 text-[15px]">
              Browse components
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/templates" className="rb-btn-ghost h-11 px-5 text-[15px]">
              Website Marketplace
            </Link>
          </div>

          <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-2 text-center text-[13px] text-[var(--text-muted)]">
            <span className="rb-live-dot shrink-0" />
            <span>
              <strong className="font-medium text-[var(--text-primary)]">MIT open source</strong> · {totalVariants} installable variants · zero Pro paywalls
            </span>
          </div>
        </div>

        <HeroInteractiveStage />
      </section>

      {/* 2. WHAT'S INSIDE — RICH INTERACTIVE BENTO */}
      <section className="mx-auto max-w-[1324px] px-5 py-20 lg:px-7">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-[var(--font-sans)] text-[clamp(32px,3.3vw,44px)] font-medium leading-[1.07] tracking-[-0.042em] text-[var(--text-primary)]">
            What&apos;s inside
          </h2>
          <p className="max-w-sm text-[14.5px] leading-relaxed text-[var(--text-muted)]">
            Every component comes with an interactive preview, editable source and installation instructions.
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-12">
          {/* Card 1: 67 components with fanned interactive covers */}
          <Link href="/components" className="rb-card-interactive group flex min-h-[250px] flex-col justify-between overflow-hidden p-6 md:col-span-5">
            <div className="relative flex h-28 items-center justify-center">
              {[
                { label: 'SplitText', rot: -12, x: -58, tone: '#222228' },
                { label: 'Aurora', rot: -4, x: -20, tone: '#1c1530' },
                { label: 'Dock', rot: 4, x: 20, tone: '#18181c' },
                { label: 'Silk', rot: 12, x: 58, tone: '#131d2b' },
              ].map((c, idx) => (
                <div
                  key={c.label}
                  className="absolute flex h-24 w-20 items-end rounded-[12px] border border-white/10 p-2 font-mono text-[9.5px] text-white/80 shadow-xl transition-transform duration-300 group-hover:-translate-y-2"
                  style={{
                    backgroundColor: c.tone,
                    transform: `translateX(${c.x}px) rotate(${c.rot}deg)`,
                    zIndex: idx,
                  }}
                >
                  {c.label}
                </div>
              ))}
            </div>
            <div className="flex items-end justify-between gap-4">
              <div>
                <h3 className="text-[17px] font-medium text-[var(--text-primary)]">{totalComponents} free components</h3>
                <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                  Text, motion, UI, micro, and {bgCount} Canvas/WebGL shaders.
                </p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
            </div>
          </Link>

          {/* Card 2: 6 standalone websites with stacked mini browser frames */}
          <Link href="/templates" className="rb-card-interactive group flex min-h-[250px] flex-col justify-between overflow-hidden p-6 md:col-span-4">
            <div className="relative flex h-28 items-center justify-center">
              <div className="absolute h-20 w-36 -translate-x-5 rotate-[-6deg] rounded-[10px] border border-white/10 bg-[#050b09] p-2 transition-transform duration-300 group-hover:-translate-x-8 group-hover:rotate-[-9deg]">
                <div className="h-1.5 w-8 rounded bg-emerald-400/50" />
                <div className="mt-2 h-8 rounded bg-emerald-500/10" />
              </div>
              <div className="absolute h-20 w-36 translate-x-5 rotate-[5deg] rounded-[10px] border border-black/15 bg-[#f6f4ef] p-2 shadow-xl transition-transform duration-300 group-hover:translate-x-8 group-hover:rotate-[8deg]">
                <div className="h-1.5 w-8 rounded bg-black/20" />
                <div className="mt-2 h-8 rounded bg-black/5" />
              </div>
            </div>
            <div className="flex items-end justify-between gap-4">
              <div>
                <h3 className="text-[17px] font-medium text-[var(--text-primary)]">{totalWebsites} Git websites</h3>
                <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                  Complete Next.js 16 apps ready to preview or clone.
                </p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
            </div>
          </Link>

          {/* Card 3: Interactive Pick your stack */}
          <div className="rb-card flex min-h-[250px] flex-col justify-between p-6 md:col-span-3">
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-1 rounded-[10px] bg-[var(--bg-body)] p-1 ring-1 ring-[var(--inset-border)]">
                {(['JS', 'TS'] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setLang(item)}
                    className={`cursor-pointer rounded-[7px] py-1.5 text-[12px] font-medium transition ${
                      lang === item
                        ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                        : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-1 rounded-[10px] bg-[var(--bg-body)] p-1 ring-1 ring-[var(--inset-border)]">
                {(['CSS', 'TW'] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setStyle(item)}
                    className={`cursor-pointer rounded-[7px] py-1.5 text-[12px] font-medium transition ${
                      style === item
                        ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                        : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {item === 'CSS' ? 'CSS' : 'Tailwind'}
                  </button>
                ))}
              </div>
              <div className="rounded-[8px] bg-[var(--bg-body)] px-2.5 py-2 font-mono text-[10.5px] text-[var(--code-name)] ring-1 ring-[var(--inset-border)]">
                SplitText.{lang === 'TS' ? 'tsx' : 'jsx'} {style === 'CSS' ? '+ .css' : '(tw)'}
              </div>
            </div>
            <div>
              <h3 className="text-[16px] font-medium text-[var(--text-primary)]">Pick your stack</h3>
              <p className="mt-1 text-[12.5px] text-[var(--text-muted)]">Synced globally across docs.</p>
            </div>
          </div>

          {/* Card 4: Visual Editors Dock */}
          <Link href="/tools" className="rb-card-interactive group flex min-h-[190px] flex-col justify-between p-6 md:col-span-4">
            <div className="flex items-end gap-2">
              {[Wand2, Layers, LayoutTemplate, Code2, Terminal].map((Icon, i) => (
                <span
                  key={i}
                  className="flex h-10 w-10 items-center justify-center rounded-[11px] bg-[var(--bg-body)] text-[var(--text-primary)] ring-1 ring-[var(--inset-border)] transition-transform duration-200 hover:-translate-y-1.5 hover:scale-110"
                >
                  <Icon className="h-4 w-4" />
                </span>
              ))}
            </div>
            <div className="flex items-end justify-between">
              <div>
                <h3 className="text-[16px] font-medium text-[var(--text-primary)]">Browser studios</h3>
                <p className="mt-1 text-[13px] text-[var(--text-muted)]">Shader lab, 3D mockups, and landing builder.</p>
              </div>
              <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)]" />
            </div>
          </Link>

          {/* Card 5: Interactive Coding Agent Switcher */}
          <div className="rb-card flex min-h-[190px] flex-col justify-between p-6 md:col-span-4">
            <div className="space-y-2.5">
              <div className="flex items-center gap-1 rounded-[9px] bg-[var(--bg-body)] p-1 ring-1 ring-[var(--inset-border)]">
                {(['claude', 'cursor', 'antigravity'] as const).map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setAgentTab(a)}
                    className={`flex-1 cursor-pointer rounded-[6px] py-1 text-[11px] font-medium capitalize transition ${
                      agentTab === a
                        ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                        : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
              <div className="truncate rounded-[8px] bg-[var(--bg-body)] px-3 py-2 font-mono text-[10.5px] text-[var(--code-name)] ring-1 ring-[var(--inset-border)]">
                {AGENT_SNIPPETS[agentTab]}
              </div>
            </div>
            <Link href="/docs/mcp" className="mt-3 flex items-center justify-between text-[13.5px] font-medium text-[var(--text-primary)] hover:opacity-80">
              <span className="inline-flex items-center gap-1.5"><Bot className="h-4 w-4 text-[var(--text-muted)]" /> Use your coding agent</span>
              <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)]" />
            </Link>
          </div>

          {/* Card 6: Open Source MIT */}
          <div className="rb-card flex min-h-[190px] flex-col justify-between p-6 md:col-span-4">
            <div className="flex items-center justify-between">
              <span className="rounded-[6px] bg-[var(--code-chip)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-primary)]">
                MIT License
              </span>
              <button
                type="button"
                onClick={() => void copyText('git clone https://github.com/siiyad/Pixel-Kit.git', 'Git clone command copied')}
                className="inline-flex cursor-pointer items-center gap-1 rounded-[7px] bg-[var(--bg-body)] px-2.5 py-1 font-mono text-[10.5px] text-[var(--text-muted)] ring-1 ring-[var(--inset-border)] hover:text-[var(--text-primary)]"
              >
                <Copy className="h-3 w-3" /> Clone
              </button>
            </div>
            <div>
              <h3 className="text-[16px] font-medium text-[var(--text-primary)]">100% open source</h3>
              <p className="mt-1 text-[13px] text-[var(--text-muted)]">Zero Pro paywalls. Inspect, fork, and ship commercially.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SEE THEM IN ACTION — SMOOTH DUAL-ROW CONTINUOUS MOTION MARQUEE */}
      <section className="py-16">
        <div className="mx-auto mb-10 flex max-w-[1324px] flex-wrap items-end justify-between gap-4 px-5 lg:px-7">
          <div>
            <h2 className="font-[var(--font-sans)] text-[clamp(32px,3.3vw,44px)] font-medium leading-[1.07] tracking-[-0.042em] text-[var(--text-primary)]">
              See them in action
            </h2>
            <p className="mt-2.5 text-[15px] text-[var(--text-muted)]">
              Hover any row to pause, click any tile to open its live playground.
            </p>
          </div>
          <Link href="/components" className="rb-btn-ghost h-10 px-4 text-[13px]">
            Browse all {totalComponents} components
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="pk-marquee-wrap space-y-3 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
          <div className="pk-marquee-track-l gap-3">
            {[...MARQUEE_ROW_A, ...MARQUEE_ROW_A].map((item, i) => (
              <Link
                key={`a-${item.name}-${i}`}
                href={item.href}
                className="rb-card-interactive group flex h-[176px] w-[280px] shrink-0 flex-col overflow-hidden p-2"
              >
                <div className="flex flex-1 items-center justify-center overflow-hidden rounded-[14px] border border-[var(--inset-border)] bg-[#0b0b0c]">
                  <MarqueeTileVisual kind={item.kind} />
                </div>
                <div className="flex items-center justify-between px-2 pt-2 text-[12.5px]">
                  <span className="font-medium text-[var(--text-primary)]">{item.name}</span>
                  <span className="font-mono text-[10.5px] text-[var(--text-dimmed)]">{item.cat}</span>
                </div>
              </Link>
            ))}
          </div>

          <div className="pk-marquee-track-r gap-3">
            {[...MARQUEE_ROW_B, ...MARQUEE_ROW_B].map((item, i) => (
              <Link
                key={`b-${item.name}-${i}`}
                href={item.href}
                className="rb-card-interactive group flex h-[176px] w-[280px] shrink-0 flex-col overflow-hidden p-2"
              >
                <div className="flex flex-1 items-center justify-center overflow-hidden rounded-[14px] border border-[var(--inset-border)] bg-[#0b0b0c]">
                  <MarqueeTileVisual kind={item.kind} />
                </div>
                <div className="flex items-center justify-between px-2 pt-2 text-[12.5px]">
                  <span className="font-medium text-[var(--text-primary)]">{item.name}</span>
                  <span className="font-mono text-[10.5px] text-[var(--text-dimmed)]">{item.cat}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. ONE COMMAND. YOUR CODE. — LIVE GPU WEBGL WAVE + PALETTE SWITCHER */}
      <section className="mx-auto grid max-w-[1324px] items-center gap-10 px-5 py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:px-7">
        <div className="space-y-6">
          <div>
            <h2 className="font-[var(--font-sans)] text-[clamp(32px,3.3vw,44px)] font-medium leading-[1.07] tracking-[-0.042em] text-[var(--text-primary)]">
              One command. Your code.
            </h2>
            <p className="mt-3.5 max-w-md text-[15.5px] leading-relaxed text-[var(--text-muted)]">
              Install a component from your terminal, clone a full website via Git, or copy a prompt for your coding agent. The source goes straight into your project.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link href="/docs/get-started/installation" className="rb-btn-ghost h-9 px-4 text-[13px]">
              Installation guide <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link href="/docs/mcp" className="inline-flex h-9 items-center gap-1.5 px-2 text-[13px] font-medium text-[var(--text-muted)] transition hover:text-[var(--text-primary)]">
              Set up MCP <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rb-card overflow-hidden p-1.5">
            <div className="flex flex-wrap gap-1 pb-1.5">
              {CLI_TABS.map((tab) => {
                const active = tab.id === cliTab;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCliTab(tab.id)}
                    className={`relative inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-[12.5px] font-medium transition ${
                      active ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="pk-cli-tab"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-[10px] bg-[var(--bg-body)] ring-1 ring-[var(--inset-border)]"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      {tab.id === 'terminal' ? <Terminal className="h-3.5 w-3.5" /> : tab.id === 'git' ? <FolderGit2 className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="rb-inset flex items-center justify-between gap-3 px-4 py-4">
              <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[12.5px] text-[var(--text-primary)]">
                <span className="mr-2 select-none text-[var(--text-dimmed)]">$</span>
                {activeCli.cmd}
              </code>
              <button
                type="button"
                aria-label="Copy command"
                onClick={() => void handleCopyCli()}
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[8px] bg-[var(--bg-card)] text-[var(--text-muted)] transition hover:text-[var(--text-primary)]"
              >
                {copiedCli ? <Check className="h-3.5 w-3.5 text-[#4ade80]" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Live Interactive GPU Shader Card */}
        <div className="rb-card overflow-hidden p-2">
          <div className="relative h-[300px] overflow-hidden rounded-[16px] bg-[#0b0b0c] sm:h-[340px]">
            {showCode ? (
              <pre className="h-full overflow-auto p-5 font-mono text-[12.5px] leading-relaxed text-[var(--code-value)]">
                <code>{`import { GradientWaves } from '@/components/pixel-kit/GradientWaves';

export function HeroBackdrop() {
  return (
    <GradientWaves
      waveColor="${palette.a}"
      secondaryColor="${palette.b}"
      speed={${palette.speed}}
      amplitude={2.4}
    />
  );
}`}</code>
              </pre>
            ) : (
              <GradientWavesCanvas
                waveColor={palette.a}
                secondaryColor={palette.b}
                speed={palette.speed}
                amplitude={2.4}
                swell={32}
                lightAngle={135}
              />
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 px-3 pb-1.5 pt-3">
            <Link href="/docs/backgrounds/velvet-aurora" className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--text-primary)] hover:opacity-80">
              Gradient Waves <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            </Link>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                {PALETTES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-label={`${p.label} palette`}
                    onClick={() => setPalette(p)}
                    className={`h-5 w-5 cursor-pointer rounded-full transition ${
                      palette.id === p.id ? 'ring-2 ring-[var(--text-primary)] ring-offset-2 ring-offset-[var(--bg-card)]' : 'opacity-80 hover:opacity-100'
                    }`}
                    style={{ background: `linear-gradient(135deg, ${p.a}, ${p.b})` }}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowCode((v) => !v)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] bg-[var(--bg-body)] px-3 py-1.5 font-mono text-[11.5px] font-medium text-[var(--text-primary)] ring-1 ring-[var(--inset-border)] transition hover:bg-[var(--bg-elevated)]"
              >
                <Code2 className="h-3.5 w-3.5" />
                {showCode ? 'Preview' : 'Code'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. WEBSITE MARKETPLACE — REAL MINI UI WIREFRAME PREVIEWS */}
      <section className="mx-auto max-w-[1324px] px-5 py-16 lg:px-7">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-[var(--font-sans)] text-[clamp(32px,3.3vw,44px)] font-medium leading-[1.07] tracking-[-0.042em] text-[var(--text-primary)]">
              Website Marketplace
            </h2>
            <p className="mt-2.5 text-[15px] text-[var(--text-muted)]">
              {totalWebsites} complete Next.js 16 sites stored in separate Git folders. Preview live, inspect real files, or clone instantly.
            </p>
          </div>
          <Link href="/templates" className="rb-btn-ghost h-10 px-4 text-[13px]">
            View all {totalWebsites} websites
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {GENERATED_WEBSITES.map((site) => (
            <article key={site.slug} className="rb-card-interactive group flex flex-col justify-between p-2.5">
              <div className="space-y-3">
                <Link href={`/templates/${site.slug}`} className="block overflow-hidden rounded-[14px]">
                  <WebsiteMiniMockup tpl={site} />
                </Link>
                <div className="space-y-1 px-2">
                  <div className="flex items-center justify-between gap-2">
                    <Link href={`/templates/${site.slug}`} className="text-[16px] font-medium tracking-[-0.02em] text-[var(--text-primary)]">
                      {site.name}
                    </Link>
                    <span className="font-mono text-[10.5px] text-[var(--text-dimmed)]">{site.category}</span>
                  </div>
                  <p className="line-clamp-2 text-[12.5px] leading-relaxed text-[var(--text-muted)]">{site.tagline}</p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1.5 px-2 pb-1">
                <button
                  type="button"
                  onClick={() => void copyText(site.cloneCommands?.degit || `npx degit siiyad/Pixel-Kit/websites/${site.slug}`, 'Git command copied')}
                  className="min-w-0 flex-1 cursor-pointer truncate rounded-[9px] bg-[var(--bg-body)] px-3 py-2 text-left font-mono text-[10.5px] text-[var(--text-muted)] ring-1 ring-[var(--inset-border)] transition hover:text-[var(--text-primary)]"
                >
                  $ {site.cloneCommands?.degit || `npx degit siiyad/Pixel-Kit/websites/${site.slug}`}
                </button>
                <Link href={`/templates/${site.slug}`} className="rb-btn-primary h-[34px] shrink-0 px-3 text-[12px]">
                  Open
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 6. FREE CREATIVE TOOLS — REAL INTERACTIVE MINI STUDIOS */}
      <section className="mx-auto max-w-[1324px] px-5 py-20 lg:px-7">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-[var(--font-sans)] text-[clamp(32px,3.3vw,44px)] font-medium leading-[1.07] tracking-[-0.042em] text-[var(--text-primary)]">
            Free creative tools
          </h2>
          <Link href="/tools" className="rb-btn-ghost h-10 px-4 text-[13px]">
            Explore all 3 tools <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
          <div className="rb-card space-y-1 p-2">
            {[
              {
                id: 'background-studio' as const,
                title: 'Background Studio',
                desc: `Tune any of the ${bgCount} animated shaders live and export TSX or PNG snapshots.`,
                icon: Wand2,
              },
              {
                id: 'center-stage' as const,
                title: 'Center Stage',
                desc: 'Move your mouse inside to test live 3D perspective framing for product shots.',
                icon: Layers,
              },
              {
                id: 'builder' as const,
                title: 'Landing Builder',
                desc: 'Reorder modular page blocks live right here and export clean TSX.',
                icon: LayoutTemplate,
              },
            ].map(({ id, title, desc, icon: Icon }) => {
              const active = activeTool === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTool(id)}
                  className={`flex w-full cursor-pointer items-start gap-3.5 rounded-[14px] p-4 text-left transition ${
                    active ? 'bg-[var(--bg-elevated)] ring-1 ring-[var(--inset-border)]' : 'hover:bg-[var(--bg-elevated)]/60'
                  }`}
                >
                  <Icon className={`mt-0.5 h-4.5 w-4.5 shrink-0 ${active ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}`} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between text-[14.5px] font-medium text-[var(--text-primary)]">
                      <span>{title}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                    </div>
                    <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-muted)]">{desc}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rb-card overflow-hidden p-2">
            <div className="relative flex h-[340px] flex-col justify-between overflow-hidden rounded-[16px] bg-[#0b0b0c] p-5 sm:h-[380px]">
              {activeTool === 'background-studio' && (
                <>
                  <div className="absolute inset-0">
                    <GradientWavesCanvas waveColor={studioColor} secondaryColor="#e4e4e7" speed={studioSpeed} amplitude={2.2} swell={34} />
                  </div>
                  <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 rounded-[10px] bg-black/55 p-1.5 backdrop-blur">
                      {['#2563eb', '#7c3aed', '#059669', '#ea580c'].map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          aria-label={`Set studio color ${hex}`}
                          onClick={() => setStudioColor(hex)}
                          className={`h-5 w-5 cursor-pointer rounded-full ${studioColor === hex ? 'ring-2 ring-white' : 'opacity-75'}`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                    <Link href="/tools/background-studio" className="rb-btn-primary h-8 px-3 text-[12px]">
                      Launch Studio
                    </Link>
                  </div>
                  <div className="relative z-10 flex max-w-xs items-center gap-3 rounded-[10px] bg-black/55 px-3 py-2 text-[11.5px] text-white backdrop-blur">
                    <span className="font-mono text-white/75">Speed</span>
                    <input
                      type="range"
                      min={0.1}
                      max={1.2}
                      step={0.05}
                      value={studioSpeed}
                      onChange={(e) => setStudioSpeed(Number(e.target.value))}
                      className="pk-range flex-1"
                    />
                    <span className="font-mono">{studioSpeed.toFixed(2)}</span>
                  </div>
                </>
              )}

              {activeTool === 'center-stage' && (
                <div
                  onPointerMove={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = (e.clientX - rect.left) / rect.width - 0.5;
                    const y = (e.clientY - rect.top) / rect.height - 0.5;
                    setTilt({ rx: -y * 22, ry: x * 24 });
                  }}
                  onPointerLeave={() => setTilt({ rx: 6, ry: -10 })}
                  className="flex h-full flex-col items-center justify-center gap-5 [perspective:900px]"
                >
                  <div
                    className="w-full max-w-md rounded-[16px] border border-white/15 bg-[#151517] p-4 shadow-[0_30px_70px_rgba(0,0,0,0.65)] transition-transform duration-150"
                    style={{ transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)` }}
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                        <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                        <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                      </div>
                      <span className="font-mono text-[10px] text-white/40">Move mouse to tilt</span>
                    </div>
                    <div className="h-28 rounded-[10px] bg-gradient-to-br from-[#1f2937] via-[#111827] to-[#312e81]" />
                  </div>
                  <Link href="/tools/center-stage" className="rb-btn-primary h-9 px-4 text-[12.5px]">
                    Open Center Stage
                  </Link>
                </div>
              )}

              {activeTool === 'builder' && (
                <div className="flex h-full flex-col items-center justify-center gap-4">
                  <div className="w-full max-w-md space-y-2">
                    {blocks.map((b, i) => (
                      <div key={b} className="flex items-center justify-between rounded-[10px] bg-[#151517] px-4 py-2.5 text-[13px] ring-1 ring-white/[0.08]">
                        <span className="flex items-center gap-3 text-[#fafafa]">
                          <span className="font-mono text-[11px] text-[#7c7c85]">0{i + 1}</span>
                          {b}
                        </span>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            aria-label={`Move ${b} up`}
                            disabled={i === 0}
                            onClick={() => moveBlock(i, -1)}
                            className="cursor-pointer rounded-[6px] bg-white/[0.06] p-1 text-white/75 hover:text-white disabled:opacity-25"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Move ${b} down`}
                            disabled={i === blocks.length - 1}
                            onClick={() => moveBlock(i, 1)}
                            className="cursor-pointer rounded-[6px] bg-white/[0.06] p-1 text-white/75 hover:text-white disabled:opacity-25"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Link href="/builder" className="rb-btn-primary h-9 px-4 text-[12.5px]">
                    Open Landing Builder
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 7. QUESTIONS, ANSWERED */}
      <section className="mx-auto grid max-w-[1324px] gap-10 px-5 py-16 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:px-7">
        <div>
          <h2 className="font-[var(--font-sans)] text-[clamp(32px,3.3vw,44px)] font-medium leading-[1.07] tracking-[-0.042em] text-[var(--text-primary)]">
            Questions, answered
          </h2>
          <p className="mt-3 max-w-xs text-[14.5px] text-[var(--text-muted)]">
            Straight answers about licensing, Git downloads, and stack support.
          </p>
        </div>
        <div className="space-y-2.5">
          {FAQ_ITEMS.map((item, idx) => {
            const open = openFaq === idx;
            return (
              <div key={item.q} className="rb-card overflow-hidden">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenFaq(open ? -1 : idx)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-medium text-[var(--text-primary)]"
                >
                  <span>{item.q}</span>
                  <ChevronDown className={`h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform ${open ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-5 text-[14px] leading-relaxed text-[var(--text-muted)]">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
