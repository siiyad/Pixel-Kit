import type {
  DesignBlueprint,
  GeneratedSiteBundle,
  SiteSectionFile,
} from '../../shared/types';

function makeXrayHelpers(xrayProp = 'xray', selectedProp = 'selectedId', onSelectProp = 'onSelectSection') {
  return `const ring = ${xrayProp}
    ? \`cursor-pointer transition ring-2 ring-inset \${${selectedProp} === secId ? 'ring-white/80' : 'ring-white/20 hover:ring-white/55'}\`
    : '';
  const badge = ${xrayProp} ? (
    <span className="pointer-events-none absolute left-4 top-3 z-40 rounded-full bg-white px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#09090b] shadow">
      {label} ({secId})
    </span>
  ) : null;
  const pick = () => { if (${xrayProp}) ${onSelectProp}(secId); };`;
}

export function generateProceduralSite(blueprint: DesignBlueprint): GeneratedSiteBundle {
  const { palette, brandCopy, selectedComponents, slug, title, style } = blueprint;
  const bgComp = selectedComponents.find((c) => c.role === 'background');
  const textComp = selectedComponents.find((c) => c.role === 'text');
  const microComp = selectedComponents.find((c) => c.role === 'micro');
  const accent = palette.accent;
  const accent2 = palette.accentSecondary;

  const isLightAccent = /^#(f|e|d)/i.test(accent);
  const btnText = isLightAccent ? '#09090b' : '#ffffff';

  const bgPropsJson = JSON.stringify(
    bgComp?.name === 'VelvetAurora'
      ? {
          colorA: palette.surfaceAlt,
          colorB: palette.accentSecondary === '#38bdf8' ? '#334155' : palette.accent,
          colorC: palette.accentSecondary,
          speed: 0.9,
          scale: 1.3,
          noiseIntensity: 0.16,
          interactive: true,
        }
      : bgComp?.defaults || {}
  );

  const sections: SiteSectionFile[] = [
    {
      id: 'navbar',
      label: 'Navbar',
      file: 'sections/Navbar.tsx',
      summary: 'Floating responsive navigation bar with clean brand glyph, section links, and primary action.',
      componentsUsed: [],
      code: `'use client';

export interface SectionProps {
  xray?: boolean;
  selectedId?: string | null;
  onSelectSection?: (id: string) => void;
}

export function Navbar({ xray = false, selectedId = null, onSelectSection = () => {} }: SectionProps) {
  const secId = 'navbar';
  const label = 'Navbar';
  ${makeXrayHelpers()}

  return (
    <header
      id="pk-sec-navbar"
      onClick={pick}
      className={\`sticky top-0 z-30 w-full border-b px-4 py-3.5 backdrop-blur-xl sm:px-6 \${ring}\`}
      style={{ backgroundColor: '${palette.background}cc', borderColor: '${palette.border}' }}
    >
      {badge}
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
        <a href="#pk-sec-hero" className="flex items-center gap-2.5 text-sm font-semibold tracking-tight" style={{ color: '${palette.textPrimary}' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="2" y="2" width="20" height="20" rx="6" fill="${accent}" fillOpacity="0.16" stroke="${accent}" strokeWidth="1.5" />
            <path d="M8 15L12 8L16 15H8Z" stroke="${accent2}" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
          <span>${brandCopy.brandName}</span>
        </a>
        <nav aria-label="Template sections" className="hidden items-center gap-6 text-xs md:flex" style={{ color: '${palette.textMuted}' }}>
          <a href="#pk-sec-features" className="transition hover:text-white">Features</a>
          <a href="#pk-sec-showcase" className="transition hover:text-white">Architecture</a>
          <a href="#pk-sec-pricing" className="transition hover:text-white">Pricing</a>
        </nav>
        <a
          href="#pk-sec-pricing"
          className="inline-flex shrink-0 items-center rounded-full px-4 py-1.5 text-xs font-semibold transition hover:opacity-90"
          style={{ backgroundColor: '${accent}', color: '${btnText}' }}
        >
          ${brandCopy.primaryCta}
        </a>
      </div>
    </header>
  );
}
`,
    },
    {
      id: 'hero',
      label: 'Hero',
      file: 'sections/Hero.tsx',
      summary: `Full-bleed ${bgComp?.name || 'shader'} backdrop behind animated display headline and dual CTAs.`,
      componentsUsed: [bgComp?.name, textComp?.name].filter(Boolean) as string[],
      code: `'use client';

import { motion } from 'motion/react';
import { RegistryPreview } from '@/components/RegistryPreview';
import type { SectionProps } from './Navbar';

export function Hero({ xray = false, selectedId = null, onSelectSection = () => {} }: SectionProps) {
  const secId = 'hero';
  const label = 'Hero';
  ${makeXrayHelpers()}

  return (
    <section
      id="pk-sec-hero"
      onClick={pick}
      className={\`relative w-full overflow-hidden px-5 py-24 sm:px-6 sm:py-32 lg:py-36 \${ring}\`}
      style={{ backgroundColor: '${palette.background}' }}
    >
      {badge}
      ${
        bgComp
          ? `<div className="pointer-events-none absolute inset-0">
        <RegistryPreview name="${bgComp.name}" props={${bgPropsJson}} />
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(180deg, ${palette.background}44 0%, ${palette.background}66 55%, ${palette.background} 100%)' }}
        />
      </div>`
          : ''
      }
      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="inline-flex max-w-full items-center rounded-full border px-3.5 py-1 font-mono text-[11px]"
          style={{
            borderColor: '${palette.border}',
            backgroundColor: '${palette.surface}cc',
            color: '${palette.textPrimary}',
          }}
        >
          <span className="truncate">${brandCopy.heroBadge}</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08 }}
          className="mt-6 font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.06] tracking-[-0.035em] sm:text-6xl"
          style={{ color: '${palette.textPrimary}' }}
        >
          ${brandCopy.heroHeadline}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.16 }}
          className="mt-5 max-w-2xl text-sm leading-relaxed sm:text-base"
          style={{ color: '${palette.textMuted}' }}
        >
          ${brandCopy.heroSubcopy}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.24 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <a
            href="#pk-sec-pricing"
            className="inline-flex items-center justify-center rounded-full px-6 py-2.5 text-sm font-semibold transition hover:opacity-90"
            style={{ backgroundColor: '${accent}', color: '${btnText}' }}
          >
            ${brandCopy.primaryCta}
          </a>
          <a
            href="#pk-sec-showcase"
            className="inline-flex items-center justify-center rounded-full border px-6 py-2.5 text-sm font-medium transition hover:bg-white/10"
            style={{ borderColor: '${palette.border}', color: '${palette.textPrimary}', backgroundColor: '${palette.surface}99' }}
          >
            ${brandCopy.secondaryCta}
          </a>
        </motion.div>
      </div>
    </section>
  );
}
`,
    },
    {
      id: 'logos',
      label: 'LogoStrip',
      file: 'sections/LogoStrip.tsx',
      summary: 'Minimal geometric wordmark strip showcasing platform compatibility.',
      componentsUsed: [],
      code: `'use client';

import type { SectionProps } from './Navbar';

const PARTNERS = ['NORTHSTAR', 'KILN OS', 'STRATA', 'VECTOR GRID', 'HELIOS'];

export function LogoStrip({ xray = false, selectedId = null, onSelectSection = () => {} }: SectionProps) {
  const secId = 'logos';
  const label = 'LogoStrip';
  ${makeXrayHelpers()}

  return (
    <section
      id="pk-sec-logos"
      onClick={pick}
      className={\`relative w-full border-y px-5 py-10 sm:px-6 \${ring}\`}
      style={{ backgroundColor: '${palette.background}', borderColor: '${palette.border}' }}
    >
      {badge}
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6">
        <p className="font-mono text-[11px]" style={{ color: '${palette.textMuted}' }}>
          Built for teams shipping static-first developer software
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
          {PARTNERS.map((partner) => (
            <span
              key={partner}
              className="flex items-center gap-2 font-mono text-xs font-semibold tracking-wider opacity-75"
              style={{ color: '${palette.textPrimary}' }}
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <rect x="2" y="2" width="12" height="12" rx="3" stroke="${accent2}" strokeWidth="1.4" />
                <circle cx="8" cy="8" r="2" fill="${accent}" />
              </svg>
              {partner}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
`,
    },
    {
      id: 'features',
      label: 'BentoFeatures',
      file: 'sections/BentoFeatures.tsx',
      summary: 'Asymmetric responsive bento feature grid with crisp inline SVG diagrams.',
      componentsUsed: ['SpotlightCard'],
      code: `'use client';

import { motion } from 'motion/react';
import type { SectionProps } from './Navbar';

const TILES = [
  {
    code: '01',
    title: 'Deterministic Builds',
    desc: 'Every component compiles into strict TypeScript, scoped CSS, and static JSON snapshots.',
    span: 'md:col-span-2',
    bars: [78, 92, 64, 96, 84],
  },
  {
    code: '02',
    title: 'Edge Latency',
    desc: 'Pre-rendered bundles deploy globally without server cold starts.',
    span: '',
    bars: [42, 68, 86],
  },
  {
    code: '03',
    title: 'GPU Shaders',
    desc: 'DPR-capped OGL WebGL2 backgrounds clean up GPU contexts on unmount.',
    span: '',
    bars: [65, 88, 72],
  },
  {
    code: '04',
    title: 'Accessible Motion',
    desc: 'Honors reduced-motion preferences with instant keyboard focus visibility.',
    span: 'md:col-span-2',
    bars: [90, 74, 88, 95, 79],
  },
];

export function BentoFeatures({ xray = false, selectedId = null, onSelectSection = () => {} }: SectionProps) {
  const secId = 'features';
  const label = 'BentoFeatures';
  ${makeXrayHelpers()}

  return (
    <section
      id="pk-sec-features"
      onClick={pick}
      className={\`relative w-full px-5 py-20 sm:px-6 sm:py-24 \${ring}\`}
      style={{ backgroundColor: '${palette.background}' }}
    >
      {badge}
      <div className="mx-auto max-w-6xl space-y-12">
        <div className="max-w-2xl space-y-3">
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight sm:text-4xl" style={{ color: '${palette.textPrimary}' }}>
            Modular building blocks
          </h2>
          <p className="text-sm leading-relaxed sm:text-base" style={{ color: '${palette.textMuted}' }}>
            Designed as independent sections you can inspect, copy, or recombine without breaking responsive layout rules.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {TILES.map((tile, idx) => (
            <motion.article
              key={tile.code}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.42, delay: idx * 0.06 }}
              className={\`flex min-w-0 flex-col justify-between gap-6 rounded-3xl border p-6 \${tile.span}\`}
              style={{ backgroundColor: '${palette.surface}', borderColor: '${palette.border}' }}
            >
              <div className="space-y-2.5">
                <span className="font-mono text-xs" style={{ color: '${accent2}' }}>{tile.code}</span>
                <h3 className="text-lg font-semibold" style={{ color: '${palette.textPrimary}' }}>{tile.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: '${palette.textMuted}' }}>{tile.desc}</p>
              </div>
              <svg viewBox="0 0 220 48" className="h-12 w-full" aria-hidden="true">
                {tile.bars.map((pct, bIdx) => {
                  const barW = Math.floor(190 / tile.bars.length) - 8;
                  const x = 8 + bIdx * (barW + 8);
                  const h = Math.max(8, Math.round((pct / 100) * 38));
                  return (
                    <rect
                      key={bIdx}
                      x={x}
                      y={44 - h}
                      width={barW}
                      height={h}
                      rx="4"
                      fill={bIdx % 2 === 0 ? '${accent}' : '${accent2}'}
                      fillOpacity={bIdx % 2 === 0 ? 0.8 : 0.45}
                    />
                  );
                })}
              </svg>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
`,
    },
    {
      id: 'showcase',
      label: 'InteractiveShowcase',
      file: 'sections/InteractiveShowcase.tsx',
      summary: 'Interactive tab switcher with inline SVG pipeline diagram and code preview.',
      componentsUsed: microComp ? [microComp.name] : [],
      code: `'use client';

import { motion } from 'motion/react';
import { useState } from 'react';
import type { SectionProps } from './Navbar';

const MODES = [
  {
    id: 'cli',
    label: 'CLI Pipeline',
    headline: 'Generate, compile, and verify automatically',
    body: 'Every pull request includes Playwright motion-diff captures and responsive overflow assertions before review.',
    snippet: 'npm run bot:site -- --name "${slug}" --style "${style}"',
  },
  {
    id: 'xray',
    label: 'X-Ray Copy',
    headline: 'Inspect and lift any individual section',
    body: 'Switch X-Ray mode on in the template preview to copy clean standalone TSX for the exact band you need.',
    snippet: 'npx shadcn@latest add @pixel-kit/${bgComp?.name || 'Aurora'}-TS-TW',
  },
  {
    id: 'edge',
    label: 'Static Export',
    headline: 'Zero runtime dependencies on Cloudflare Pages',
    body: 'Ship pure HTML, CSS, and tree-shaken JavaScript with predictable global caching.',
    snippet: 'npm run build && wrangler pages deploy out',
  },
];

export function InteractiveShowcase({ xray = false, selectedId = null, onSelectSection = () => {} }: SectionProps) {
  const secId = 'showcase';
  const label = 'InteractiveShowcase';
  const [active, setActive] = useState(MODES[0].id);
  const current = MODES.find((m) => m.id === active) ?? MODES[0];
  ${makeXrayHelpers()}

  return (
    <section
      id="pk-sec-showcase"
      onClick={pick}
      className={\`relative w-full px-5 py-20 sm:px-6 sm:py-24 \${ring}\`}
      style={{ backgroundColor: '${palette.surface}' }}
    >
      {badge}
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center">
        <div className="space-y-6">
          <div className="inline-flex flex-wrap gap-1 rounded-full border p-1" style={{ borderColor: '${palette.border}', backgroundColor: '${palette.background}' }}>
            {MODES.map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActive(mode.id);
                }}
                className="relative cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition"
                style={{ color: active === mode.id ? '${btnText}' : '${palette.textMuted}' }}
              >
                {active === mode.id && (
                  <motion.span
                    layoutId="tpl-showcase-pill"
                    className="absolute inset-0 rounded-full"
                    style={{ backgroundColor: '${accent}' }}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{mode.label}</span>
              </button>
            ))}
          </div>

          <div className="space-y-3">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight sm:text-3xl" style={{ color: '${palette.textPrimary}' }}>
              {current.headline}
            </h2>
            <p className="text-sm leading-relaxed sm:text-base" style={{ color: '${palette.textMuted}' }}>
              {current.body}
            </p>
          </div>
        </div>

        <div
          className="min-w-0 overflow-hidden rounded-3xl border p-5 sm:p-6"
          style={{ backgroundColor: '${palette.background}', borderColor: '${palette.border}' }}
        >
          <div className="mb-4 flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
            <span className="ml-2 truncate font-mono text-[11px]" style={{ color: '${palette.textMuted}' }}>
              {current.id}.terminal
            </span>
          </div>
          <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-2xl border p-4 font-mono text-xs leading-relaxed" style={{ borderColor: '${palette.border}', backgroundColor: '${palette.surface}', color: '${palette.textPrimary}' }}>
            <code>$ {current.snippet}</code>
          </pre>
          <svg viewBox="0 0 360 72" className="mt-5 h-16 w-full" aria-hidden="true">
            <rect x="4" y="14" width="96" height="44" rx="10" fill="${palette.surfaceAlt}" stroke="${palette.border}" />
            <rect x="132" y="14" width="96" height="44" rx="10" fill="${palette.surfaceAlt}" stroke="${accent}" strokeOpacity="0.6" />
            <rect x="260" y="14" width="96" height="44" rx="10" fill="${palette.surfaceAlt}" stroke="${accent2}" strokeOpacity="0.6" />
            <line x1="100" y1="36" x2="132" y2="36" stroke="${accent2}" strokeWidth="1.5" strokeDasharray="4 4" />
            <line x1="228" y1="36" x2="260" y2="36" stroke="${accent}" strokeWidth="1.5" strokeDasharray="4 4" />
            <text x="52" y="40" textAnchor="middle" fill="${palette.textPrimary}" fontSize="10" fontFamily="monospace">BUILD</text>
            <text x="180" y="40" textAnchor="middle" fill="${palette.textPrimary}" fontSize="10" fontFamily="monospace">VERIFY</text>
            <text x="308" y="40" textAnchor="middle" fill="${palette.textPrimary}" fontSize="10" fontFamily="monospace">DEPLOY</text>
          </svg>
        </div>
      </div>
    </section>
  );
}
`,
    },
    {
      id: 'pricing',
      label: 'Pricing',
      file: 'sections/Pricing.tsx',
      summary: 'Three-column responsive pricing grid with billing cycle toggle.',
      componentsUsed: [],
      code: `'use client';

import { useState } from 'react';
import type { SectionProps } from './Navbar';

export function Pricing({ xray = false, selectedId = null, onSelectSection = () => {} }: SectionProps) {
  const secId = 'pricing';
  const label = 'Pricing';
  const [annual, setAnnual] = useState(true);
  ${makeXrayHelpers()}

  const plans = [
    {
      name: 'Hobby',
      price: '$0',
      note: 'Open-source & personal sites',
      perks: ['All 4-variant exports', 'Local preview server', 'Static ZIP bundles'],
      featured: false,
    },
    {
      name: 'Team',
      price: annual ? '$29' : '$39',
      note: 'Growing product engineering orgs',
      perks: ['Automated Draft PR queue', 'Visual diff history', 'Shared design tokens'],
      featured: true,
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      note: 'Self-hosted & regulated teams',
      perks: ['Zero Trust access gate', 'Custom shader reviews', 'Priority SLA support'],
      featured: false,
    },
  ];

  return (
    <section
      id="pk-sec-pricing"
      onClick={pick}
      className={\`relative w-full px-5 py-20 sm:px-6 sm:py-24 \${ring}\`}
      style={{ backgroundColor: '${palette.background}' }}
    >
      {badge}
      <div className="mx-auto max-w-6xl space-y-10">
        <div className="flex flex-col items-center gap-4 text-center">
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight sm:text-4xl" style={{ color: '${palette.textPrimary}' }}>
            Transparent pricing
          </h2>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setAnnual((v) => !v);
            }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium"
            style={{ borderColor: '${palette.border}', backgroundColor: '${palette.surface}', color: '${palette.textPrimary}' }}
          >
            <span>Billing:</span>
            <span style={{ color: '${accent2}' }}>{annual ? 'Annual (Save 25%)' : 'Monthly'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className="flex min-w-0 flex-col justify-between rounded-3xl border p-6 sm:p-7"
              style={{
                backgroundColor: plan.featured ? '${palette.surfaceAlt}' : '${palette.surface}',
                borderColor: plan.featured ? '${accent}' : '${palette.border}',
              }}
            >
              <div>
                <div className="text-sm font-semibold" style={{ color: '${palette.textPrimary}' }}>{plan.name}</div>
                <div className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold" style={{ color: '${palette.textPrimary}' }}>
                  {plan.price}
                </div>
                <p className="mt-1.5 text-xs" style={{ color: '${palette.textMuted}' }}>{plan.note}</p>
                <ul className="mt-6 space-y-2.5 text-xs" style={{ color: '${palette.textPrimary}' }}>
                  {plan.perks.map((perk) => (
                    <li key={perk} className="flex items-center gap-2">
                      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path d="M3.5 8.5L6.5 11.5L12.5 5" stroke="${accent2}" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                className="mt-8 w-full cursor-pointer rounded-full py-2.5 text-xs font-semibold transition hover:opacity-90"
                style={{
                  backgroundColor: plan.featured ? '${accent}' : 'transparent',
                  color: plan.featured ? '${btnText}' : '${palette.textPrimary}',
                  border: plan.featured ? 'none' : '1px solid ${palette.border}',
                }}
              >
                Choose {plan.name}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
`,
    },
    {
      id: 'footer',
      label: 'Footer',
      file: 'sections/Footer.tsx',
      summary: 'Compact responsive footer with contact identifier and registry attribution.',
      componentsUsed: [],
      code: `'use client';

import type { SectionProps } from './Navbar';

export function Footer({ xray = false, selectedId = null, onSelectSection = () => {} }: SectionProps) {
  const secId = 'footer';
  const label = 'Footer';
  ${makeXrayHelpers()}

  return (
    <footer
      id="pk-sec-footer"
      onClick={pick}
      className={\`relative w-full border-t px-5 py-10 sm:px-6 \${ring}\`}
      style={{ backgroundColor: '${palette.background}', borderColor: '${palette.border}' }}
    >
      {badge}
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 text-xs" style={{ color: '${palette.textMuted}' }}>
        <div className="space-y-1">
          <div className="font-semibold" style={{ color: '${palette.textPrimary}' }}>${brandCopy.brandName}</div>
          <div className="font-mono text-[11px]">${brandCopy.domain}</div>
        </div>
        <div className="font-mono text-[11px]">${style} · Composed by Pixel-Kit site-bot</div>
      </div>
    </footer>
  );
}
`,
    },
  ];

  const templatePageCode = `'use client';

import { BentoFeatures } from './sections/BentoFeatures';
import { Footer } from './sections/Footer';
import { Hero } from './sections/Hero';
import { InteractiveShowcase } from './sections/InteractiveShowcase';
import { LogoStrip } from './sections/LogoStrip';
import { Navbar, type SectionProps } from './sections/Navbar';
import { Pricing } from './sections/Pricing';

export default function TemplatePage({
  xray = false,
  selectedId = null,
  onSelectSection = () => {},
}: SectionProps) {
  const props = { xray, selectedId, onSelectSection };
  return (
    <div
      className="min-h-screen w-full overflow-x-clip"
      style={{ backgroundColor: '${palette.background}', color: '${palette.textPrimary}' }}
    >
      <Navbar {...props} />
      <Hero {...props} />
      <LogoStrip {...props} />
      <BentoFeatures {...props} />
      <InteractiveShowcase {...props} />
      <Pricing {...props} />
      <Footer {...props} />
    </div>
  );
}
`;

  const promptMd = `# ${title} (${style})

Complete multi-section website template generated for Pixel-Kit.

## Palette Tokens
- Background: \`${palette.background}\`
- Surface: \`${palette.surface}\`
- Surface Alt: \`${palette.surfaceAlt}\`
- Accent: \`${palette.accent}\`
- Accent Secondary: \`${palette.accentSecondary}\`

## Embedded Pixel-Kit Components
${selectedComponents.map((c) => `- \`npx shadcn@latest add @pixel-kit/${c.name}-TS-TW\` (${c.role})`).join('\n')}

## Sections Included
${sections.map((s) => `- \`${s.file}\` — ${s.summary}`).join('\n')}
`;

  return {
    slug,
    name: title,
    tagline: brandCopy.tagline,
    category: style,
    description: `${style} multi-section template combining ${selectedComponents.map((c) => c.name).join(', ')} with responsive Bento features, interactive terminal showcase, and tiered pricing.`,
    accent,
    palette,
    fonts: blueprint.fonts,
    componentsUsed: selectedComponents.map((c) => c.name),
    sections,
    templatePageCode,
    promptMd,
    generator: 'local-procedural',
    createdAt: new Date().toISOString(),
  };
}
