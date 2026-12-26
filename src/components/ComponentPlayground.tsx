'use client';

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Code2,
  Copy,
  Eye,
  Heart,
  Link2,
  Maximize2,
  Monitor,
  RotateCcw,
  Smartphone,
  Sparkles,
  Tablet,
  Terminal,
  X,
} from 'lucide-react';
import { strToU8, zipSync } from 'fflate';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { GENERATED_COMPONENT_SUMMARIES } from '@/generated/registry-index';
import { buildAiPrompt, formatUsage, type ComponentMeta } from '@/lib/catalog';
import { flavorFrom, SITE_URL, type FlavorId } from '@/lib/utils';
import { CopyButton } from './CopyButton';
import { usePrefs, type PackageManager } from './PreferencesProvider';
import { RegistryPreview } from './RegistryPreview';
import { useToast } from './Toast';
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
type StageBg = 'plain' | 'grid' | 'dots' | 'light';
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
  const { notify } = useToast();
  const aiMenuRef = useRef<HTMLDivElement | null>(null);
  const [aiMenuOpen, setAiMenuOpen] = useState(false);
  const [tab, setTab] = useState<ActiveTab>('preview');
  const [stageBg, setStageBg] = useState<StageBg>('plain');
  const [viewport, setViewport] = useState<ViewportMode>('full');
  const [installMode, setInstallMode] = useState<'cli' | 'manual'>('cli');
  const [replayKey, setReplayKey] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [sharedCopied, setSharedCopied] = useState(false);
  const [values, setValues] = useState<Record<string, string | number | boolean>>(meta.defaults);

  const related = useMemo(
    () =>
      GENERATED_COMPONENT_SUMMARIES.filter(
        (c) => c.category === meta.category && c.name !== meta.name
      ).slice(0, 4),
    [meta.category, meta.name]
  );

  useEffect(() => {
    if (!aiMenuOpen) return;
    const onClick = (e: MouseEvent) => {
      if (aiMenuRef.current && !aiMenuRef.current.contains(e.target as Node)) setAiMenuOpen(false);
    };
    window.addEventListener('mousedown', onClick);
    return () => window.removeEventListener('mousedown', onClick);
  }, [aiMenuOpen]);

  const isSaved = has(meta.name);
  const flavor = flavorFrom(lang, style);
  const currentSource = sources[flavor];
  const currentHtml = highlightedSources[flavor];

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreen]);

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
    stageBg === 'grid'
      ? 'pk-stage-grid'
      : stageBg === 'dots'
        ? 'pk-stage-dots'
        : stageBg === 'light'
          ? 'pk-stage-light'
          : 'pk-stage-plain';

  const stageWidthClass =
    viewport === 'mobile' ? 'max-w-[375px]' : viewport === 'tablet' ? 'max-w-[768px]' : 'max-w-full';

  const isFill = meta.stageHint === 'fill';

  const setVal = (key: string, val: string | number | boolean) => {
    setValues((prev) => ({ ...prev, [key]: val }));
  };

  const copyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setSharedCopied(true);
      notify('Share link copied');
      window.setTimeout(() => setSharedCopied(false), 1500);
    } catch {
      setSharedCopied(false);
    }
  };

  const copyQuick = async (text: string, msg: string) => {
    setAiMenuOpen(false);
    try {
      await navigator.clipboard.writeText(text);
      notify(msg);
    } catch {
      // ignore clipboard errors
    }
  };

  const downloadBundle = () => {
    const ext = lang === 'TS' ? 'tsx' : 'jsx';
    const entries: Record<string, Uint8Array> = {
      [`${meta.name}.${ext}`]: strToU8(currentSource),
      'README.md': strToU8(
        `# ${meta.name} (${flavor})\n\n${meta.description}\n\n## Dependencies\n${
          meta.dependencies.length ? `npm install ${meta.dependencies.join(' ')}` : 'Zero external dependencies.'
        }\n\n## Docs\n${SITE_URL}/docs/${meta.category}/${meta.slug}\n\nLicense: MIT\n`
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
    <article className="space-y-6">
      {/* Header matching React Bits 2.0 */}
      <header className="space-y-2 pb-1">
        <h1 className="font-[var(--font-sans)] text-[clamp(34px,3.6vw,46px)] font-medium leading-[1.08] tracking-[-0.042em] text-[var(--text-primary)]">
          {meta.name}
        </h1>
        <p className="max-w-2xl text-[15px] leading-relaxed text-[var(--text-muted)]">{meta.description}</p>
      </header>

      {/* Toolbar matching React Bits 2.0 */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div
          role="tablist"
          aria-label="Component documentation views"
          className="inline-flex h-9 items-center gap-0.5 rounded-[10px] bg-[var(--bg-card)] p-0.5 ring-1 ring-[var(--inset-border)]"
        >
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
                className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] px-3 text-[13px] font-medium transition ${
                  active
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] ring-1 ring-[var(--shell-border)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Viewport switcher */}
          <div className="hidden h-9 items-center gap-0.5 rounded-[10px] bg-[var(--bg-card)] p-0.5 ring-1 ring-[var(--inset-border)] sm:inline-flex">
            {[
              { id: 'full', label: 'Desktop width', icon: Monitor },
              { id: 'tablet', label: 'Tablet width', icon: Tablet },
              { id: 'mobile', label: 'Mobile width', icon: Smartphone },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-label={label}
                onClick={() => setViewport(id as ViewportMode)}
                className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] transition ${
                  viewport === id
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>

          {/* Favorite / Share / Expand */}
          <div className="inline-flex h-9 items-center gap-0.5 rounded-[10px] bg-[var(--bg-card)] p-0.5 ring-1 ring-[var(--inset-border)]">
            <button
              type="button"
              onClick={() => toggle(meta.name)}
              aria-label={isSaved ? 'Remove from favorites' : 'Add to favorites'}
              className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] transition ${
                isSaved ? 'text-[#f43f5e]' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => void copyShareUrl()}
              aria-label="Copy share link"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] text-[var(--text-muted)] transition hover:text-[var(--text-primary)]"
            >
              {sharedCopied ? <Check className="h-3.5 w-3.5 text-[#4ade80]" /> : <Link2 className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => setFullscreen(true)}
              aria-label="Open fullscreen preview"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] text-[var(--text-muted)] transition hover:text-[var(--text-primary)]"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Copy for AI Dropdown matching React Bits 2.0 */}
          <div ref={aiMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setAiMenuOpen((v) => !v)}
              aria-expanded={aiMenuOpen}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] bg-[var(--bg-card)] px-3 text-[12.5px] font-medium text-[var(--text-primary)] ring-1 ring-[var(--inset-border)] transition hover:bg-[var(--bg-elevated)]"
            >
              <Copy className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              <span>Copy for AI</span>
              <ChevronDown className="h-3 w-3 text-[var(--text-muted)]" />
            </button>
            {aiMenuOpen && (
              <div className="rb-card absolute right-0 top-11 z-40 w-[236px] space-y-0.5 rounded-[14px] p-1.5 shadow-2xl">
                {[
                  { label: 'Copy AI Prompt (md)', fn: () => copyQuick(aiPrompt, 'AI prompt copied') },
                  { label: `Copy shadcn CLI (${flavor})`, fn: () => copyQuick(shadcnCmd, 'shadcn CLI copied') },
                  { label: `Copy jsrepo CLI (${flavor})`, fn: () => copyQuick(jsrepoCmd, 'jsrepo CLI copied') },
                  { label: `Copy Raw Source (${flavor})`, fn: () => copyQuick(currentSource, 'Source code copied') },
                  { label: 'Download ZIP Bundle', fn: () => { setAiMenuOpen(false); downloadBundle(); notify(`Downloaded ${meta.name}-${flavor}.zip`); } },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => void opt.fn()}
                    className="flex w-full cursor-pointer items-center rounded-[9px] px-3 py-2 text-left text-[12px] text-[var(--text-secondary)] transition hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* PREVIEW TAB */}
      {tab === 'preview' && (
        <div className="space-y-6">
          {/* Pure #0b0b0c Rounded Stage matching React Bits 2.0 */}
          <div className={`mx-auto transition-[max-width] duration-300 ${stageWidthClass}`}>
            <div
              className={`relative flex w-full items-center justify-center overflow-hidden rounded-[22px] border border-[var(--border-subtle)] ${stageBgClass} ${
                isFill ? 'h-[480px] p-0' : 'min-h-[400px] p-8 sm:p-12'
              }`}
            >
              {/* Top-right floating Refresh button */}
              <button
                type="button"
                onClick={() => setReplayKey((k) => k + 1)}
                aria-label="Replay animation"
                className="absolute right-3.5 top-3.5 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] bg-[var(--bg-card)]/90 text-[var(--text-muted)] ring-1 ring-[var(--inset-border)] backdrop-blur transition hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
              >
                <RotateCcw className="h-4 w-4" />
              </button>

              {/* Subtle bottom-right stage background toggle */}
              <div className="absolute bottom-3.5 right-3.5 z-20 inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--bg-card)]/85 p-0.5 text-[11px] ring-1 ring-[var(--inset-border)] backdrop-blur">
                {(['plain', 'grid', 'dots', 'light'] as const).map((bg) => (
                  <button
                    key={bg}
                    type="button"
                    onClick={() => setStageBg(bg)}
                    className={`cursor-pointer rounded-[6px] px-2 py-0.5 capitalize transition ${
                      stageBg === bg
                        ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {bg}
                  </button>
                ))}
              </div>

              <div key={replayKey} className={isFill ? 'h-full w-full' : 'flex w-full items-center justify-center'}>
                <RegistryPreview name={meta.name} props={values} />
              </div>
            </div>
          </div>

          {/* Customize Frame — Exact React Bits 2.0 Scrubber Track Grid */}
          {meta.controls.length > 0 && (
            <section className="rb-card p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-[15px] font-medium text-[var(--text-primary)]">Customize</h2>
                <button
                  type="button"
                  onClick={() => setValues(meta.defaults)}
                  className="cursor-pointer text-[12px] text-[var(--text-muted)] transition hover:text-[var(--text-primary)]"
                >
                  Reset
                </button>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {meta.controls.map((ctrl) => {
                  const val = values[ctrl.key];

                  if (ctrl.type === 'range') {
                    const min = ctrl.min ?? 0;
                    const max = ctrl.max ?? 100;
                    const num = Number(val);
                    const pct = Math.max(0, Math.min(100, ((num - min) / Math.max(max - min, 0.0001)) * 100));
                    return (
                      <div key={ctrl.key} className="rb-scrubber">
                        <div className="rb-scrubber-fill" style={{ width: `${pct}%` }} />
                        <div className="rb-scrubber-ticks" />
                        <div className="rb-scrubber-thumb" style={{ left: `${pct}%` }} />
                        <span className="pointer-events-none relative z-10 text-[12.5px] text-[var(--text-muted)]">
                          {ctrl.label}
                        </span>
                        <span className="pointer-events-none relative z-10 font-mono text-[12px] font-medium text-[var(--text-primary)] tabular-nums">
                          {String(val)}
                          {ctrl.unit ?? ''}
                        </span>
                        <input
                          id={`ctrl-${ctrl.key}`}
                          aria-label={ctrl.label}
                          type="range"
                          min={min}
                          max={max}
                          step={ctrl.step ?? 1}
                          value={num}
                          onChange={(e) => setVal(ctrl.key, Number(e.target.value))}
                        />
                      </div>
                    );
                  }

                  if (ctrl.type === 'boolean') {
                    return (
                      <div
                        key={ctrl.key}
                        className="flex h-10 items-center justify-between rounded-[10px] border border-[var(--inset-border)] bg-[var(--bg-elevated)] px-3"
                      >
                        <label htmlFor={`ctrl-${ctrl.key}`} className="text-[12.5px] text-[var(--text-muted)]">
                          {ctrl.label}
                        </label>
                        <button
                          id={`ctrl-${ctrl.key}`}
                          type="button"
                          role="switch"
                          aria-checked={Boolean(val)}
                          onClick={() => setVal(ctrl.key, !val)}
                          className={`flex h-5 w-9 cursor-pointer items-center rounded-full p-0.5 transition ${
                            val ? 'justify-end bg-[#d4d4d8]' : 'justify-start bg-[#38383d]'
                          }`}
                        >
                          <span className={`block h-4 w-4 rounded-full shadow ${val ? 'bg-[#0b0b0c]' : 'bg-[#fafafa]'}`} />
                        </button>
                      </div>
                    );
                  }

                  if (ctrl.type === 'select') {
                    return (
                      <div
                        key={ctrl.key}
                        className="flex h-10 items-center justify-between gap-2 rounded-[10px] border border-[var(--inset-border)] bg-[var(--bg-elevated)] px-3"
                      >
                        <label htmlFor={`ctrl-${ctrl.key}`} className="shrink-0 text-[12.5px] text-[var(--text-muted)]">
                          {ctrl.label}
                        </label>
                        <select
                          id={`ctrl-${ctrl.key}`}
                          value={String(val)}
                          onChange={(e) => setVal(ctrl.key, e.target.value)}
                          className="cursor-pointer bg-transparent text-right text-[12.5px] font-medium text-[var(--text-primary)] outline-none"
                        >
                          {(ctrl.options ?? []).map((opt) => (
                            <option key={opt} value={opt} className="bg-[#151517] text-[#fafafa]">
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  }

                  if (ctrl.type === 'color') {
                    return (
                      <div
                        key={ctrl.key}
                        className="flex h-10 items-center justify-between gap-2 rounded-[10px] border border-[var(--inset-border)] bg-[var(--bg-elevated)] px-3"
                      >
                        <label htmlFor={`ctrl-${ctrl.key}`} className="shrink-0 text-[12.5px] text-[var(--text-muted)]">
                          {ctrl.label}
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            id={`ctrl-${ctrl.key}`}
                            type="color"
                            value={String(val)}
                            onChange={(e) => setVal(ctrl.key, e.target.value)}
                            className="h-6 w-6 cursor-pointer overflow-hidden rounded-[6px] border border-white/15 bg-transparent"
                          />
                          <input
                            id={`ctrl-${ctrl.key}-hex`}
                            type="text"
                            aria-label={`${ctrl.label} hex`}
                            value={String(val)}
                            onChange={(e) => setVal(ctrl.key, e.target.value)}
                            className="w-[74px] rounded-[6px] bg-[var(--bg-body)] px-1.5 py-0.5 font-mono text-[11.5px] text-[var(--text-primary)] ring-1 ring-[var(--inset-border)] outline-none"
                          />
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={ctrl.key}
                      className="flex h-10 items-center justify-between gap-2 rounded-[10px] border border-[var(--inset-border)] bg-[var(--bg-elevated)] px-3"
                    >
                      <label htmlFor={`ctrl-${ctrl.key}`} className="shrink-0 text-[12.5px] text-[var(--text-muted)]">
                        {ctrl.label}
                      </label>
                      <input
                        id={`ctrl-${ctrl.key}`}
                        type="text"
                        value={String(val)}
                        onChange={(e) => setVal(ctrl.key, e.target.value)}
                        className="min-w-0 flex-1 bg-transparent text-right text-[12.5px] font-medium text-[var(--text-primary)] outline-none"
                      />
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Props Table Frame — Exact React Bits 2.0 Outer #151517 / Inner #0b0b0c */}
          <section className="rb-card p-1.5">
            <div className="flex items-center justify-between px-4 py-3">
              <h2 className="text-[15px] font-medium text-[var(--text-primary)]">Props</h2>
              <span className="text-[12px] text-[var(--text-muted)]">
                {meta.props.length} {meta.props.length === 1 ? 'property' : 'properties'}
              </span>
            </div>
            <div className="rb-inset overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[var(--inset-divider)] text-[12px] text-[var(--text-muted)]">
                    <th className="w-[20%] px-4 py-3 font-medium">Property</th>
                    <th className="w-[21%] px-4 py-3 font-medium">Type</th>
                    <th className="w-[22%] px-4 py-3 font-medium">Default</th>
                    <th className="w-[37%] px-4 py-3 font-medium">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--inset-divider)]">
                  {meta.props.map((prop) => (
                    <tr key={prop.name} className="transition hover:bg-white/[0.024]">
                      <td className="px-4 py-3 font-mono text-[12px] text-[var(--code-name)]">{prop.name}</td>
                      <td className="px-4 py-3 font-mono text-[12px] text-[var(--code-type)]">{prop.type}</td>
                      <td className="px-4 py-3">
                        <span className="inline-block rounded-[6px] bg-[var(--code-chip)] px-2 py-0.5 font-mono text-[11.5px] text-[var(--code-value)] ring-1 ring-inset ring-[var(--inset-divider)]">
                          {prop.defaultValue}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[13px] leading-relaxed text-[var(--text-muted)]">{prop.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Dependencies Frame matching React Bits 2.0 */}
          <section className="rb-card flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <h2 className="text-[15px] font-medium text-[var(--text-primary)]">Dependencies</h2>
              <p className="mt-0.5 text-[12px] text-[var(--text-muted)]">
                {meta.dependencies.length === 0
                  ? 'Zero external packages required'
                  : `${meta.dependencies.length} required package${meta.dependencies.length > 1 ? 's' : ''}`}
              </p>
            </div>
            {depInstallCmd ? (
              <div className="rb-inset flex min-w-[260px] max-w-full flex-1 items-center justify-between gap-3 px-4 py-2.5 sm:max-w-md">
                <code className="overflow-x-auto whitespace-nowrap font-mono text-[12px] text-[var(--text-primary)]">
                  {depInstallCmd}
                </code>
                <CopyButton text={depInstallCmd} className="shrink-0" />
              </div>
            ) : (
              <span className="rounded-[8px] bg-[var(--code-chip)] px-3 py-1.5 font-mono text-[11.5px] text-[#4ade80]">
                React only
              </span>
            )}
          </section>
        </div>
      )}

      {/* CODE TAB */}
      {tab === 'code' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-[10px] bg-[var(--bg-card)] p-0.5 ring-1 ring-[var(--inset-border)] text-[12px]">
                {(['JS', 'TS'] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setLang(item)}
                    className={`cursor-pointer rounded-[8px] px-3 py-1 font-mono font-medium transition ${
                      lang === item
                        ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <div className="inline-flex rounded-[10px] bg-[var(--bg-card)] p-0.5 ring-1 ring-[var(--inset-border)] text-[12px]">
                {(['CSS', 'TW'] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setStyle(item)}
                    className={`cursor-pointer rounded-[8px] px-3 py-1 font-mono font-medium transition ${
                      style === item
                        ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {item === 'TW' ? 'Tailwind' : 'CSS'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <section className="rb-card space-y-3 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 text-[14px] font-medium text-[var(--text-primary)]">
                <Terminal className="h-4 w-4 text-[var(--text-muted)]" />
                Install ({flavor})
              </div>
              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-[8px] bg-[var(--bg-body)] p-0.5 text-[11.5px] ring-1 ring-[var(--inset-border)]">
                  {(['cli', 'manual'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setInstallMode(mode)}
                      className={`cursor-pointer rounded-[6px] px-2.5 py-1 capitalize ${
                        installMode === mode ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
                <div className="inline-flex rounded-[8px] bg-[var(--bg-body)] p-0.5 text-[11.5px] ring-1 ring-[var(--inset-border)]">
                  {PM_LIST.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setPm(item)}
                      className={`cursor-pointer rounded-[6px] px-2 py-1 font-mono ${
                        pm === item ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {installMode === 'cli' ? (
              <div className="space-y-2">
                <div className="rb-inset flex items-center justify-between gap-3 px-4 py-3">
                  <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[12px] text-[var(--text-primary)]">
                    {shadcnCmd}
                  </code>
                  <CopyButton text={shadcnCmd} className="shrink-0" />
                </div>
                <div className="rb-inset flex items-center justify-between gap-3 px-4 py-3">
                  <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[12px] text-[var(--text-muted)]">
                    {jsrepoCmd}
                  </code>
                  <CopyButton text={jsrepoCmd} className="shrink-0" />
                </div>
              </div>
            ) : depInstallCmd ? (
              <div className="rb-inset flex items-center justify-between gap-3 px-4 py-3">
                <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[12px] text-[var(--text-primary)]">
                  {depInstallCmd}
                </code>
                <CopyButton text={depInstallCmd} className="shrink-0" />
              </div>
            ) : (
              <p className="text-[13px] text-[var(--text-muted)]">No extra packages needed — copy the source file below.</p>
            )}
          </section>

          <section className="rb-card overflow-hidden p-1.5">
            <div className="flex items-center justify-between px-4 py-2.5">
              <span className="font-mono text-[12px] text-[var(--text-muted)]">Usage (synced to Customize controls)</span>
              <CopyButton text={liveUsage} />
            </div>
            <pre className="rb-inset overflow-x-auto p-5 font-mono text-[12.5px] leading-relaxed text-[var(--code-value)]">
              <code>{liveUsage}</code>
            </pre>
          </section>

          <section className="rb-card pk-code-wrap overflow-hidden p-1.5">
            <div className="flex items-center justify-between px-4 py-2.5">
              <span className="font-mono text-[12px] text-[var(--text-muted)]">
                {meta.name}.{lang === 'TS' ? 'tsx' : 'jsx'} ({flavor})
              </span>
              <CopyButton text={currentSource} />
            </div>
            <div className="rb-inset overflow-hidden">
              <div dangerouslySetInnerHTML={{ __html: currentHtml }} />
            </div>
          </section>

          {style === 'CSS' && cssSource && (
            <section className="rb-card pk-code-wrap overflow-hidden p-1.5">
              <div className="flex items-center justify-between px-4 py-2.5">
                <span className="font-mono text-[12px] text-[var(--text-muted)]">{meta.name}.css</span>
                <CopyButton text={cssSource} />
              </div>
              <div className="rb-inset overflow-hidden">
                <div dangerouslySetInnerHTML={{ __html: highlightedCss }} />
              </div>
            </section>
          )}
        </div>
      )}

      {/* AI PROMPT TAB */}
      {tab === 'prompt' && (
        <section className="rb-card overflow-hidden p-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
            <span className="text-[12.5px] font-medium text-[var(--text-secondary)]">
              Ready for Cursor, Claude Code, and Antigravity ({flavor})
            </span>
            <CopyButton text={aiPrompt} label="Copy Prompt" />
          </div>
          <pre className="rb-inset overflow-x-auto whitespace-pre-wrap p-5 font-mono text-[12.5px] leading-relaxed text-[var(--code-value)]">
            {aiPrompt}
          </pre>
        </section>
      )}

      {/* Related Components Strip matching React Bits 2.0 */}
      {related.length > 0 && (
        <section className="space-y-3 pt-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-[16px] font-medium text-[var(--text-primary)]">
                More {meta.category.replace('-', ' ')}
              </h2>
              <p className="text-[12.5px] text-[var(--text-muted)]">100% free &amp; open source — explore sibling components.</p>
            </div>
            <Link href="/components" className="inline-flex items-center gap-1 text-[12.5px] text-[var(--text-muted)] hover:text-[var(--text-primary)]">
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <Link
                key={item.name}
                href={`/docs/${item.category}/${item.slug}`}
                className="rb-card-interactive group flex flex-col justify-between gap-3 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="truncate text-[14px] font-medium text-[var(--text-primary)]">{item.name}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-dimmed)] transition group-hover:text-[var(--text-primary)]" />
                </div>
                <p className="line-clamp-2 text-[12px] leading-relaxed text-[var(--text-muted)]">{item.description}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Prev / Next Navigation matching React Bits 2.0 */}
      <nav className="grid gap-3 pt-4 sm:grid-cols-2">
        {prev ? (
          <Link
            href={`/docs/${prev.category}/${prev.slug}`}
            className="rb-card-interactive flex items-center gap-3 p-4"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
            <div className="min-w-0">
              <div className="text-[11px] text-[var(--text-muted)]">Previous</div>
              <div className="truncate text-[14px] font-medium text-[var(--text-primary)]">{prev.name}</div>
            </div>
          </Link>
        ) : (
          <div />
        )}
        {next ? (
          <Link
            href={`/docs/${next.category}/${next.slug}`}
            className="rb-card-interactive flex items-center justify-end gap-3 p-4 text-right"
          >
            <div className="min-w-0">
              <div className="text-[11px] text-[var(--text-muted)]">Next</div>
              <div className="truncate text-[14px] font-medium text-[var(--text-primary)]">{next.name}</div>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
          </Link>
        ) : (
          <div />
        )}
      </nav>

      {/* Fullscreen Stage Modal */}
      {fullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${meta.name} fullscreen preview`}
          onClick={() => setFullscreen(false)}
          className="fixed inset-0 z-[100] flex flex-col bg-[#0b0b0c]/95 p-5 backdrop-blur-md"
        >
          <div className="mb-3 flex items-center justify-between" onClick={(e) => e.stopPropagation()}>
            <div className="text-[15px] font-medium text-[#fafafa]">{meta.name}</div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setReplayKey((k) => k + 1)}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[9px] bg-[#151517] px-3 text-[12px] text-[#fafafa] ring-1 ring-white/[0.08]"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Replay
              </button>
              <button
                type="button"
                aria-label="Close fullscreen preview"
                onClick={() => setFullscreen(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[9px] bg-[#151517] text-[#fafafa] ring-1 ring-white/[0.08]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div
            onClick={(e) => e.stopPropagation()}
            className={`relative flex flex-1 items-center justify-center overflow-hidden rounded-[22px] border border-white/[0.08] ${stageBgClass} ${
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
