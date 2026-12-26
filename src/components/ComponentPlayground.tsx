'use client';

import {
  ArrowLeft,
  ArrowRight,
  Code2,
  Download,
  Eye,
  Maximize2,
  Monitor,
  RotateCcw,
  Smartphone,
  Sparkles,
  Star,
  Tablet,
  Terminal,
  X,
} from 'lucide-react';
import { strToU8, zipSync } from 'fflate';
import { motion } from 'motion/react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { buildAiPrompt, formatUsage, type ComponentMeta } from '@/lib/catalog';
import { flavorFrom, SITE_URL, type FlavorId } from '@/lib/utils';
import { CopyButton } from './CopyButton';
import { usePrefs, type PackageManager } from './PreferencesProvider';
import { RegistryPreview } from './RegistryPreview';
import { useFavoriteComponents } from './useFavorites';

interface PlaygroundProps {
  meta: ComponentMeta;
  sources: Record<FlavorId, string>;
  highlightedSources: Record<FlavorId, string>;
  cssSource: string;
  highlightedCss: string;
  prev: ComponentMeta | null;
  next: ComponentMeta | null;
}

type ActiveTab = 'preview' | 'code' | 'prompt';
type StageBg = 'grid' | 'dots' | 'aurora' | 'light';
type ViewportMode = 'full' | 'tablet' | 'mobile';

const PM_LIST: PackageManager[] = ['npm', 'pnpm', 'yarn', 'bun'];

function cliPrefix(pm: PackageManager): string {
  if (pm === 'pnpm') return 'pnpm dlx';
  if (pm === 'yarn') return 'yarn dlx';
  if (pm === 'bun') return 'bunx --bun';
  return 'npx';
}

export function ComponentPlayground({
  meta,
  sources,
  highlightedSources,
  cssSource,
  highlightedCss,
  prev,
  next,
}: PlaygroundProps) {
  const { lang, style, pm, setLang, setStyle, setPm } = usePrefs();
  const { has, toggle } = useFavoriteComponents();
  const [tab, setTab] = useState<ActiveTab>('preview');
  const [stageBg, setStageBg] = useState<StageBg>('grid');
  const [viewport, setViewport] = useState<ViewportMode>('full');
  const [installMode, setInstallMode] = useState<'cli' | 'manual'>('cli');
  const [replayKey, setReplayKey] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [values, setValues] = useState<Record<string, string | number | boolean>>(meta.defaults);

  const isSaved = has(meta.name);

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreen]);

  const flavor = flavorFrom(lang, style);
  const currentSource = sources[flavor];
  const currentHtml = highlightedSources[flavor];

  const liveUsage = useMemo(() => formatUsage(meta, values), [meta, values]);
  const aiPrompt = useMemo(() => buildAiPrompt(meta, flavor, values), [meta, flavor, values]);

  const shadcnCmd = `${cliPrefix(pm)} shadcn@latest add @pixel-kit/${meta.name}-${flavor}`;
  const jsrepoCmd = `${cliPrefix(pm)} jsrepo add ${SITE_URL}/r/${meta.name}-${flavor}.json`;
  const depInstallCmd = useMemo(() => {
    if (meta.dependencies.length === 0) return '';
    const deps = meta.dependencies.join(' ');
    if (pm === 'pnpm') return `pnpm add ${deps}`;
    if (pm === 'yarn') return `yarn add ${deps}`;
    if (pm === 'bun') return `bun add ${deps}`;
    return `npm install ${deps}`;
  }, [meta.dependencies, pm]);

  const stageBgClass =
    stageBg === 'dots'
      ? 'pk-stage-dots'
      : stageBg === 'aurora'
        ? 'pk-stage-aurora'
        : stageBg === 'light'
          ? 'pk-stage-light'
          : 'pk-stage-grid';

  const stageWidthClass =
    viewport === 'mobile' ? 'max-w-[390px]' : viewport === 'tablet' ? 'max-w-[740px]' : 'max-w-full';

  const isFill = meta.stageHint === 'fill';

  const setVal = (key: string, val: string | number | boolean) => {
    setValues((prev) => ({ ...prev, [key]: val }));
  };

  const downloadBundle = () => {
    const ext = lang === 'TS' ? 'tsx' : 'jsx';
    const entries: Record<string, Uint8Array> = {
      [`${meta.name}.${ext}`]: strToU8(currentSource),
      'README.md': strToU8(
        `# ${meta.name} (${flavor})\n\n${meta.description}\n\n## Install Dependencies\n${
          meta.dependencies.length ? `npm install ${meta.dependencies.join(' ')}` : 'Zero external dependencies required.'
        }\n\n## Registry Docs\n${SITE_URL}/docs/${meta.category}/${meta.slug}\n\nLicense: MIT (Open Source)\n`
      ),
    };
    if (style === 'CSS' && cssSource) {
      entries[`${meta.name}.css`] = strToU8(cssSource);
    }
    const archive = zipSync(entries);
    const buffer = archive.buffer.slice(archive.byteOffset, archive.byteOffset + archive.byteLength) as ArrayBuffer;
    const blob = new Blob([buffer], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${meta.name}-${flavor}.zip`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <article className="space-y-8">
      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#a19cb8]">
            <Link href="/components" className="hover:text-white">Components</Link>
            <span>/</span>
            <span className="capitalize">{meta.category.replace('-', ' ')}</span>
            <span>/</span>
            <span className="text-white">{meta.name}</span>
            <span className="ml-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
              MIT · Free
            </span>
          </div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
            {meta.name}
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-[#a19cb8]">{meta.description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => toggle(meta.name)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition ${
              isSaved
                ? 'border-amber-400/50 bg-amber-500/15 text-amber-200'
                : 'border-white/12 bg-white/[0.04] text-[#d7d2ec] hover:border-white/24 hover:text-white'
            }`}
          >
            <Star className={`h-3.5 w-3.5 ${isSaved ? 'fill-amber-300 text-amber-300' : ''}`} />
            {isSaved ? 'Saved' : 'Save'}
          </button>
          <button
            type="button"
            onClick={downloadBundle}
            className="pk-btn-primary !px-4 !py-2 !text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Download .zip ({flavor})
          </button>
        </div>
      </header>

      {/* Segmented Tab Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Component documentation views" className="inline-flex rounded-full border border-white/10 bg-[#0c0818]/90 p-1">
          {[
            { id: 'preview', label: 'Preview', icon: Eye },
            { id: 'code', label: 'Code', icon: Code2 },
            { id: 'prompt', label: 'AI Prompt', icon: Sparkles },
          ].map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(id as ActiveTab)}
                className={`relative inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  active ? 'text-white' : 'text-[#a19cb8] hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="pk-doc-tab"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#8b5cf6]"
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Global flavor indicator/quick toggle */}
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-full border border-white/10 bg-[#0c0818]/85 p-0.5 text-xs">
            {(['JS', 'TS'] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setLang(item)}
                className={`cursor-pointer rounded-full px-2.5 py-1 font-mono font-medium transition ${
                  lang === item ? 'bg-white text-[#060010]' : 'text-[#a19cb8] hover:text-white'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="inline-flex rounded-full border border-white/10 bg-[#0c0818]/85 p-0.5 text-xs">
            {(['CSS', 'TW'] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setStyle(item)}
                className={`cursor-pointer rounded-full px-2.5 py-1 font-mono font-medium transition ${
                  style === item ? 'bg-[#8b5cf6] text-white' : 'text-[#a19cb8] hover:text-white'
                }`}
              >
                {item === 'TW' ? 'Tailwind' : 'CSS'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* PREVIEW TAB */}
      {tab === 'preview' && (
        <div className="space-y-8">
          {/* Live Stage */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#0c0818]/85 p-1 text-xs">
                {(['grid', 'dots', 'aurora', 'light'] as const).map((bg) => (
                  <button
                    key={bg}
                    type="button"
                    onClick={() => setStageBg(bg)}
                    className={`cursor-pointer rounded-full px-2.5 py-1 capitalize transition ${
                      stageBg === bg ? 'bg-white/14 text-white' : 'text-[#a19cb8] hover:text-white'
                    }`}
                  >
                    {bg}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <div className="hidden items-center gap-0.5 rounded-full border border-white/10 bg-[#0c0818]/85 p-1 sm:inline-flex">
                  {[
                    { id: 'full', label: 'Full width', icon: Monitor },
                    { id: 'tablet', label: 'Tablet width', icon: Tablet },
                    { id: 'mobile', label: 'Mobile width', icon: Smartphone },
                  ].map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      aria-label={label}
                      onClick={() => setViewport(id as ViewportMode)}
                      className={`cursor-pointer rounded-full p-1.5 transition ${
                        viewport === id ? 'bg-white/14 text-white' : 'text-[#a19cb8] hover:text-white'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setFullscreen(true)}
                  aria-label="Open fullscreen preview"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-white transition hover:border-[#8b5cf6] hover:bg-[#8b5cf6]/20"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Expand</span>
                </button>
                <button
                  type="button"
                  onClick={() => setReplayKey((k) => k + 1)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-white transition hover:border-[#8b5cf6] hover:bg-[#8b5cf6]/20"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Replay
                </button>
              </div>
            </div>

            <div className={`mx-auto transition-[max-width] duration-300 ${stageWidthClass}`}>
              <div
                className={`relative flex min-h-[360px] w-full items-center justify-center overflow-hidden rounded-3xl border border-white/12 shadow-[0_24px_80px_rgba(0,0,0,0.45)] ${stageBgClass} ${
                  isFill ? 'h-[420px] p-0' : 'p-8 sm:p-12'
                }`}
              >
                <div key={replayKey} className={isFill ? 'h-full w-full' : 'flex w-full items-center justify-center'}>
                  <RegistryPreview name={meta.name} props={values} />
                </div>
              </div>
            </div>
          </div>

          {/* Customize Panel */}
          {meta.controls.length > 0 && (
            <section className="pk-glass rounded-3xl p-6">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-white">Customize</h2>
                <button
                  type="button"
                  onClick={() => setValues(meta.defaults)}
                  className="cursor-pointer text-xs font-medium text-[#a19cb8] hover:text-white"
                >
                  Reset defaults
                </button>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {meta.controls.map((ctrl) => {
                  const val = values[ctrl.key];
                  return (
                    <div key={ctrl.key} className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <label htmlFor={`ctrl-${ctrl.key}`} className="font-medium text-[#d7d2ec]">
                          {ctrl.label}
                        </label>
                        {ctrl.type === 'range' && (
                          <span className="font-mono text-[#a78bfa]">
                            {String(val)}
                            {ctrl.unit ?? ''}
                          </span>
                        )}
                      </div>

                      {ctrl.type === 'range' && (
                        <input
                          id={`ctrl-${ctrl.key}`}
                          type="range"
                          className="pk-range"
                          min={ctrl.min}
                          max={ctrl.max}
                          step={ctrl.step ?? 1}
                          value={Number(val)}
                          onChange={(e) => setVal(ctrl.key, Number(e.target.value))}
                        />
                      )}

                      {ctrl.type === 'boolean' && (
                        <button
                          id={`ctrl-${ctrl.key}`}
                          type="button"
                          role="switch"
                          aria-checked={Boolean(val)}
                          onClick={() => setVal(ctrl.key, !val)}
                          className={`flex h-7 w-12 cursor-pointer items-center rounded-full border border-white/15 p-0.5 transition ${
                            val ? 'justify-end bg-[#8b5cf6]' : 'justify-start bg-white/10'
                          }`}
                        >
                          <span className="block h-5 w-5 rounded-full bg-white shadow" />
                        </button>
                      )}

                      {ctrl.type === 'select' && (
                        <select
                          id={`ctrl-${ctrl.key}`}
                          value={String(val)}
                          onChange={(e) => setVal(ctrl.key, e.target.value)}
                          className="w-full rounded-xl border border-white/12 bg-[#0a0614] px-3 py-2 text-xs text-white outline-none focus:border-[#8b5cf6]"
                        >
                          {(ctrl.options ?? []).map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      )}

                      {ctrl.type === 'color' && (
                        <div className="flex items-center gap-2.5">
                          <input
                            id={`ctrl-${ctrl.key}`}
                            type="color"
                            value={String(val)}
                            onChange={(e) => setVal(ctrl.key, e.target.value)}
                            className="h-8 w-10 cursor-pointer rounded-lg border border-white/15 bg-transparent"
                          />
                          <input
                            id={`ctrl-${ctrl.key}-hex`}
                            name={`${ctrl.key}-hex`}
                            type="text"
                            aria-label={`${ctrl.label} hex`}
                            value={String(val)}
                            onChange={(e) => setVal(ctrl.key, e.target.value)}
                            className="w-full rounded-lg border border-white/12 bg-[#0a0614] px-2.5 py-1.5 font-mono text-xs text-white outline-none focus:border-[#8b5cf6]"
                          />
                        </div>
                      )}

                      {ctrl.type === 'text' && (
                        <input
                          id={`ctrl-${ctrl.key}`}
                          type="text"
                          value={String(val)}
                          onChange={(e) => setVal(ctrl.key, e.target.value)}
                          className="w-full rounded-xl border border-white/12 bg-[#0a0614] px-3 py-2 text-xs text-white outline-none focus:border-[#8b5cf6]"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Props Reference Table */}
          <section className="space-y-4">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-white">Props</h2>
            <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0c0818]/75">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs text-[#a19cb8]">
                    <th className="px-4 py-3 font-medium">Property</th>
                    <th className="px-4 py-3 font-medium">Type</th>
                    <th className="px-4 py-3 font-medium">Default</th>
                    <th className="px-4 py-3 font-medium">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8">
                  {meta.props.map((prop) => (
                    <tr key={prop.name}>
                      <td className="px-4 py-3 font-mono text-xs text-[#e4ddff]">{prop.name}</td>
                      <td className="px-4 py-3 font-mono text-xs text-[#93c5fd]">{prop.type}</td>
                      <td className="px-4 py-3 font-mono text-xs text-[#a19cb8]">{prop.defaultValue}</td>
                      <td className="px-4 py-3 text-xs text-[#d7d2ec]">{prop.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Dependencies */}
          <section className="space-y-3">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-white">Dependencies</h2>
            <div className="flex flex-wrap gap-2">
              {meta.dependencies.length === 0 ? (
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-300">
                  Zero external dependencies
                </span>
              ) : (
                meta.dependencies.map((dep) => (
                  <span key={dep} className="rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 font-mono text-xs text-[#d7d2ec]">
                    {dep}
                  </span>
                ))
              )}
            </div>
          </section>
        </div>
      )}

      {/* CODE TAB */}
      {tab === 'code' && (
        <div className="space-y-6">
          {/* Install Section */}
          <section className="pk-glass rounded-3xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Terminal className="h-4 w-4 text-[#a78bfa]" />
                Install ({flavor})
              </div>
              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-full border border-white/10 bg-[#080412] p-0.5 text-xs">
                  {(['cli', 'manual'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setInstallMode(mode)}
                      className={`cursor-pointer rounded-full px-3 py-1 font-medium capitalize ${
                        installMode === mode ? 'bg-white/14 text-white' : 'text-[#a19cb8] hover:text-white'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
                <div className="inline-flex rounded-full border border-white/10 bg-[#080412] p-0.5 text-xs">
                  {PM_LIST.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setPm(item)}
                      className={`cursor-pointer rounded-full px-2.5 py-1 font-mono ${
                        pm === item ? 'bg-[#8b5cf6] text-white' : 'text-[#a19cb8] hover:text-white'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {installMode === 'cli' ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#080412] px-4 py-3">
                  <code className="overflow-x-auto font-mono text-xs text-[#e4ddff]">{shadcnCmd}</code>
                  <CopyButton text={shadcnCmd} />
                </div>
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#080412] px-4 py-3">
                  <code className="overflow-x-auto font-mono text-xs text-[#c4b5fd]">{jsrepoCmd}</code>
                  <CopyButton text={jsrepoCmd} />
                </div>
              </div>
            ) : depInstallCmd ? (
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#080412] px-4 py-3">
                <code className="overflow-x-auto font-mono text-xs text-[#e4ddff]">{depInstallCmd}</code>
                <CopyButton text={depInstallCmd} />
              </div>
            ) : (
              <p className="text-sm text-[#a19cb8]">No extra packages needed—copy the source file directly below.</p>
            )}
          </section>

          {/* Dynamic Usage Block */}
          <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#080412]">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
              <span className="font-mono text-xs text-[#a19cb8]">Usage (synced to Customize controls)</span>
              <CopyButton text={liveUsage} />
            </div>
            <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-relaxed text-[#e6e1f7]">
              <code>{liveUsage}</code>
            </pre>
          </section>

          {/* Full Component Source (Shiki highlighted) */}
          <section className="pk-code-wrap overflow-hidden rounded-2xl border border-white/10 bg-[#080412]">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
              <span className="font-mono text-xs text-[#a19cb8]">
                {meta.name}.{lang === 'TS' ? 'tsx' : 'jsx'} ({flavor})
              </span>
              <CopyButton text={currentSource} />
            </div>
            <div dangerouslySetInnerHTML={{ __html: currentHtml }} />
          </section>

          {/* Separate CSS stylesheet when CSS flavor selected */}
          {style === 'CSS' && cssSource && (
            <section className="pk-code-wrap overflow-hidden rounded-2xl border border-white/10 bg-[#080412]">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
                <span className="font-mono text-xs text-[#a19cb8]">{meta.name}.css</span>
                <CopyButton text={cssSource} />
              </div>
              <div dangerouslySetInnerHTML={{ __html: highlightedCss }} />
            </section>
          )}
        </div>
      )}

      {/* AI PROMPT TAB */}
      {tab === 'prompt' && (
        <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#080412]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
            <span className="text-xs font-medium text-[#d7d2ec]">
              Ready for Cursor, Claude Code, and Antigravity ({flavor})
            </span>
            <CopyButton text={aiPrompt} label="Copy Prompt" />
          </div>
          <pre className="overflow-x-auto whitespace-pre-wrap p-5 font-mono text-[13px] leading-relaxed text-[#e6e1f7]">
            {aiPrompt}
          </pre>
        </section>
      )}

      {/* Previous / Next Navigation */}
      <nav className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-8">
        {prev ? (
          <Link
            href={`/docs/${prev.category}/${prev.slug}`}
            className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.03] px-4 py-2 text-sm text-[#d7d2ec] transition hover:border-white/24 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{prev.name}</span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/docs/${next.category}/${next.slug}`}
            className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.03] px-4 py-2 text-sm text-[#d7d2ec] transition hover:border-white/24 hover:text-white"
          >
            <span>{next.name}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        ) : (
          <span />
        )}
      </nav>
      {/* Fullscreen Stage Modal */}
      {fullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${meta.name} fullscreen preview`}
          onClick={() => setFullscreen(false)}
          className="fixed inset-0 z-50 flex flex-col bg-[#040008]/95 p-5 backdrop-blur-md"
        >
          <div className="mb-3 flex items-center justify-between" onClick={(e) => e.stopPropagation()}>
            <div className="font-[family-name:var(--font-display)] text-base font-semibold text-white">
              {meta.name} — Live Fullscreen Stage
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setReplayKey((k) => k + 1)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Replay
              </button>
              <button
                type="button"
                aria-label="Close fullscreen preview"
                onClick={() => setFullscreen(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div
            onClick={(e) => e.stopPropagation()}
            className={`relative flex flex-1 items-center justify-center overflow-hidden rounded-3xl border border-white/14 ${stageBgClass} ${
              isFill ? 'p-0' : 'p-10'
            }`}
          >
            <div key={`fs-${replayKey}`} className={isFill ? 'h-full w-full' : 'flex w-full items-center justify-center'}>
              <RegistryPreview name={meta.name} props={values} />
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
