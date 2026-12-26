'use client';

import { Camera, Code2, Sparkles } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { formatUsage, type ComponentMeta } from '@/lib/catalog';
import { CopyButton } from './CopyButton';
import { RegistryPreview } from './RegistryPreview';

interface BackgroundStudioProps {
  backgrounds: ComponentMeta[];
}

interface Preset {
  name: string;
  bg: string;
  values: Record<string, string | number | boolean>;
}

const PRESETS: Preset[] = [
  { name: 'Obsidian Silk', bg: 'Silk', values: { color: '#7b4dff', speed: 0.85, scale: 1.1, noiseIntensity: 0.14 } },
  { name: 'Polar Violet', bg: 'Aurora', values: { colorA: '#5227ff', colorB: '#8b5cf6', colorC: '#38bdf8', speed: 0.9, amplitude: 0.7 } },
  { name: 'Cobalt Beams', bg: 'LightRays', values: { rayColor: '#60a5fa', rayCount: 11, speed: 0.65, spread: 1.0 } },
  { name: 'Emerald Prism', bg: 'Iridescence', values: { speed: 0.8, scale: 1.3, tintColor: '#10b981' } },
  { name: 'Signal Matrix', bg: 'DotGrid', values: { baseColor: '#241c3d', activeColor: '#a78bfa', gap: 26, dotSize: 2.4, proximity: 150 } },
  { name: 'Deep Mesh', bg: 'Particles', values: { count: 72, speed: 0.55, particleColor: '#c4b5fd', linkDistance: 120, showLinks: true } },
];

export function BackgroundStudio({ backgrounds }: BackgroundStudioProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [selectedName, setSelectedName] = useState(backgrounds[0]?.name ?? 'Aurora');
  const [valuesByBg, setValuesByBg] = useState<Record<string, Record<string, string | number | boolean>>>(() =>
    Object.fromEntries(backgrounds.map((b) => [b.name, { ...b.defaults }]))
  );
  const [snapshotStatus, setSnapshotStatus] = useState('');

  const activeMeta = useMemo(
    () => backgrounds.find((b) => b.name === selectedName) ?? backgrounds[0],
    [backgrounds, selectedName]
  );

  const activeValues = valuesByBg[activeMeta.name] ?? activeMeta.defaults;
  const exportCode = useMemo(() => formatUsage(activeMeta, activeValues), [activeMeta, activeValues]);

  const setControl = (key: string, val: string | number | boolean) => {
    setValuesByBg((prev) => ({
      ...prev,
      [activeMeta.name]: { ...(prev[activeMeta.name] ?? activeMeta.defaults), [key]: val },
    }));
  };

  const applyPreset = (preset: Preset) => {
    setSelectedName(preset.bg);
    setValuesByBg((prev) => ({ ...prev, [preset.bg]: { ...preset.values } }));
  };

  const exportPng = () => {
    const canvas = stageRef.current?.querySelector('canvas');
    if (!canvas) {
      setSnapshotStatus('No canvas found');
      return;
    }
    const isOgl = activeMeta.dependencies.includes('ogl');
    try {
      const probe = document.createElement('canvas');
      probe.width = 4;
      probe.height = 4;
      const pctx = probe.getContext('2d');
      let blank = false;
      if (pctx) {
        pctx.drawImage(canvas, 0, 0, 4, 4);
        const px = pctx.getImageData(0, 0, 4, 4).data;
        let sum = 0;
        for (let i = 0; i < px.length; i += 4) {
          sum += px[i] + px[i + 1] + px[i + 2] + px[i + 3];
        }
        blank = sum === 0;
      }
      if (blank && isOgl) {
        setSnapshotStatus('WebGL buffer cleared — use Canvas 2D or OS capture');
        window.setTimeout(() => setSnapshotStatus(''), 3200);
        return;
      }
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `pixel-kit-${activeMeta.slug}.png`;
      link.href = url;
      link.click();
      setSnapshotStatus('PNG downloaded');
      window.setTimeout(() => setSnapshotStatus(''), 2000);
    } catch {
      setSnapshotStatus('Export blocked');
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-5 pb-24 pt-24 lg:px-7">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--inset-divider)] pb-6">
        <div>
          <h1 className="font-[var(--font-sans)] text-[clamp(32px,3.4vw,44px)] font-medium leading-[1.06] tracking-[-0.042em] text-[var(--text-primary)]">
            Background Studio
          </h1>
          <p className="mt-1.5 text-[14.5px] text-[var(--text-muted)]">
            Tune all {backgrounds.length} animated Canvas 2D &amp; WebGL shaders live and export React JSX or PNG snapshots.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={exportPng} className="rb-btn-primary h-9 px-4 text-[12.5px]">
            <Camera className="h-3.5 w-3.5" />
            {snapshotStatus || 'Export PNG'}
          </button>
          <CopyButton text={exportCode} label="Copy TSX" className="h-9 px-3.5 text-[12.5px]" />
        </div>
      </header>

      {/* Presets Strip */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1.5 pr-1 text-[12px] font-medium text-[var(--text-muted)]">
          <Sparkles className="h-3.5 w-3.5" /> Presets:
        </span>
        {PRESETS.map((preset) => (
          <button
            key={preset.name}
            type="button"
            onClick={() => applyPreset(preset)}
            className="cursor-pointer rounded-[8px] border border-[var(--inset-border)] bg-[var(--bg-card)] px-3 py-1 text-[12px] text-[var(--text-secondary)] transition hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
          >
            {preset.name}
          </button>
        ))}
      </div>

      {/* Main Split Workspace */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_330px]">
        <div className="space-y-3.5">
          {/* Background Switcher */}
          <div className="flex flex-wrap gap-1.5">
            {backgrounds.map((bg) => {
              const active = bg.name === activeMeta.name;
              return (
                <button
                  key={bg.name}
                  type="button"
                  onClick={() => setSelectedName(bg.name)}
                  className={`cursor-pointer rounded-[8px] px-3 py-1.5 text-[12px] font-medium transition ${
                    active
                      ? 'bg-[var(--text-primary)] text-[var(--bg-body)]'
                      : 'bg-[var(--bg-card)] text-[var(--text-muted)] ring-1 ring-[var(--inset-border)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {bg.name}
                </button>
              );
            })}
          </div>

          {/* Live Canvas Stage */}
          <div
            ref={stageRef}
            className="relative h-[460px] w-full overflow-hidden rounded-[22px] border border-[var(--border-subtle)] bg-[#0b0b0c]"
          >
            <RegistryPreview name={activeMeta.name} props={activeValues} />
            <div className="pointer-events-none absolute inset-x-4 bottom-3.5 flex items-center justify-between font-mono text-[11px] text-white/75">
              <span>{activeMeta.name}</span>
              <span>{activeMeta.dependencies.includes('ogl') ? 'WebGL (ogl)' : 'Canvas 2D · PNG ready'}</span>
            </div>
          </div>

          {/* React Code Export */}
          <section className="rb-card overflow-hidden p-1.5">
            <div className="flex items-center justify-between px-4 py-2.5">
              <span className="inline-flex items-center gap-2 font-mono text-[12px] text-[var(--text-muted)]">
                <Code2 className="h-3.5 w-3.5" /> React Export ({activeMeta.name})
              </span>
              <CopyButton text={exportCode} label="Copy Code" />
            </div>
            <pre className="rb-inset overflow-x-auto p-4 font-mono text-[12px] leading-relaxed text-[var(--code-value)]">
              <code>{exportCode}</code>
            </pre>
          </section>
        </div>

        {/* Right Controls Rail */}
        <aside className="rb-card h-fit space-y-4 p-5">
          <div className="flex items-center justify-between border-b border-[var(--inset-divider)] pb-3">
            <h2 className="text-[15px] font-medium text-[var(--text-primary)]">
              {activeMeta.name}
            </h2>
            <button
              type="button"
              onClick={() => setValuesByBg((p) => ({ ...p, [activeMeta.name]: { ...activeMeta.defaults } }))}
              className="cursor-pointer text-[12px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              Reset
            </button>
          </div>

          <div className="space-y-2.5">
            {activeMeta.controls.map((ctrl) => {
              const val = activeValues[ctrl.key];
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
                    <span className="pointer-events-none relative z-10 text-[12px] text-[var(--text-muted)]">{ctrl.label}</span>
                    <span className="pointer-events-none relative z-10 font-mono text-[11.5px] font-medium text-[var(--text-primary)]">
                      {String(val)}{ctrl.unit ?? ''}
                    </span>
                    <input
                      id={`studio-${ctrl.key}`}
                      aria-label={ctrl.label}
                      type="range"
                      min={min}
                      max={max}
                      step={ctrl.step ?? 1}
                      value={num}
                      onChange={(e) => setControl(ctrl.key, Number(e.target.value))}
                    />
                  </div>
                );
              }
              if (ctrl.type === 'boolean') {
                return (
                  <div key={ctrl.key} className="flex h-10 items-center justify-between rounded-[10px] border border-[var(--inset-border)] bg-[var(--bg-elevated)] px-3">
                    <label htmlFor={`studio-${ctrl.key}`} className="text-[12px] text-[var(--text-muted)]">{ctrl.label}</label>
                    <button
                      id={`studio-${ctrl.key}`}
                      type="button"
                      role="switch"
                      aria-checked={Boolean(val)}
                      onClick={() => setControl(ctrl.key, !val)}
                      className={`flex h-5 w-9 cursor-pointer items-center rounded-full p-0.5 transition ${val ? 'justify-end bg-[#d4d4d8]' : 'justify-start bg-[#38383d]'}`}
                    >
                      <span className={`block h-4 w-4 rounded-full ${val ? 'bg-[#0b0b0c]' : 'bg-[#fafafa]'}`} />
                    </button>
                  </div>
                );
              }
              if (ctrl.type === 'color') {
                return (
                  <div key={ctrl.key} className="flex h-10 items-center justify-between gap-2 rounded-[10px] border border-[var(--inset-border)] bg-[var(--bg-elevated)] px-3">
                    <label htmlFor={`studio-${ctrl.key}`} className="text-[12px] text-[var(--text-muted)]">{ctrl.label}</label>
                    <div className="flex items-center gap-2">
                      <input
                        id={`studio-${ctrl.key}`}
                        type="color"
                        value={String(val)}
                        onChange={(e) => setControl(ctrl.key, e.target.value)}
                        className="h-6 w-6 cursor-pointer rounded-[6px] border border-white/15 bg-transparent"
                      />
                      <input
                        id={`studio-${ctrl.key}-hex`}
                        type="text"
                        aria-label={`${ctrl.label} hex`}
                        value={String(val)}
                        onChange={(e) => setControl(ctrl.key, e.target.value)}
                        className="w-[74px] rounded-[6px] bg-[var(--bg-body)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text-primary)] ring-1 ring-[var(--inset-border)] outline-none"
                      />
                    </div>
                  </div>
                );
              }
              return null;
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
