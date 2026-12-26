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
    <div className="mx-auto max-w-[1440px] space-y-6 px-5 pb-24 pt-24 lg:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
            Background Studio
          </h1>
          <p className="mt-1.5 text-sm text-[#a19cb8]">
            Tune all {backgrounds.length} animated Canvas 2D &amp; WebGL shaders live and export React JSX or PNG snapshots.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={exportPng} className="pk-btn-accent !px-4 !py-2 !text-xs">
            <Camera className="h-3.5 w-3.5" />
            {snapshotStatus || 'Export PNG'}
          </button>
          <CopyButton text={exportCode} label="Copy TSX" className="!px-4 !py-2 !text-xs" />
        </div>
      </header>

      {/* Presets Strip */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 pr-1 text-xs font-medium text-[#a19cb8]">
          <Sparkles className="h-3.5 w-3.5 text-[#a78bfa]" /> Presets:
        </span>
        {PRESETS.map((preset) => (
          <button
            key={preset.name}
            type="button"
            onClick={() => applyPreset(preset)}
            className="cursor-pointer rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-[#d7d2ec] transition hover:border-[#8b5cf6] hover:text-white"
          >
            {preset.name}
          </button>
        ))}
      </div>

      {/* Main Split Workspace */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4">
          {/* Background Switcher Pills */}
          <div className="flex flex-wrap gap-2">
            {backgrounds.map((bg) => {
              const active = bg.name === activeMeta.name;
              return (
                <button
                  key={bg.name}
                  type="button"
                  onClick={() => setSelectedName(bg.name)}
                  className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'border-[#8b5cf6] bg-[#8b5cf6]/25 text-white'
                      : 'border-white/10 bg-[#0d0919]/70 text-[#a19cb8] hover:text-white'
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
            className="relative h-[460px] w-full overflow-hidden rounded-3xl border border-white/14 bg-[#060010] shadow-[0_24px_80px_rgba(0,0,0,0.5)]"
          >
            <RegistryPreview name={activeMeta.name} props={activeValues} />
            <div className="pointer-events-none absolute inset-x-5 bottom-4 flex items-center justify-between text-xs font-mono text-white/75">
              <span>{activeMeta.name}</span>
              <span>{activeMeta.dependencies.includes('ogl') ? 'WebGL (ogl) · Live Shader' : 'Canvas 2D · PNG ready'}</span>
            </div>
          </div>

          {/* React Code Export */}
          <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#080412]">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
              <span className="inline-flex items-center gap-2 font-mono text-xs text-[#a19cb8]">
                <Code2 className="h-3.5 w-3.5 text-[#a78bfa]" /> React Export ({activeMeta.name})
              </span>
              <CopyButton text={exportCode} label="Copy Code" />
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[#e6e1f7]">
              <code>{exportCode}</code>
            </pre>
          </section>
        </div>

        {/* Right Controls Rail */}
        <aside className="pk-glass h-fit space-y-5 rounded-3xl p-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h2 className="font-[family-name:var(--font-display)] text-base font-semibold text-white">
              {activeMeta.name} Controls
            </h2>
            <button
              type="button"
              onClick={() => setValuesByBg((p) => ({ ...p, [activeMeta.name]: { ...activeMeta.defaults } }))}
              className="cursor-pointer text-xs text-[#a19cb8] hover:text-white"
            >
              Reset
            </button>
          </div>

          <div className="space-y-4">
            {activeMeta.controls.map((ctrl) => {
              const val = activeValues[ctrl.key];
              return (
                <div key={ctrl.key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor={`studio-${ctrl.key}`} className="font-medium text-[#d7d2ec]">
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
                      id={`studio-${ctrl.key}`}
                      type="range"
                      className="pk-range"
                      min={ctrl.min}
                      max={ctrl.max}
                      step={ctrl.step ?? 1}
                      value={Number(val)}
                      onChange={(e) => setControl(ctrl.key, Number(e.target.value))}
                    />
                  )}
                  {ctrl.type === 'boolean' && (
                    <button
                      id={`studio-${ctrl.key}`}
                      type="button"
                      role="switch"
                      aria-checked={Boolean(val)}
                      onClick={() => setControl(ctrl.key, !val)}
                      className={`flex h-7 w-12 cursor-pointer items-center rounded-full border border-white/15 p-0.5 transition ${
                        val ? 'justify-end bg-[#8b5cf6]' : 'justify-start bg-white/10'
                      }`}
                    >
                      <span className="block h-5 w-5 rounded-full bg-white" />
                    </button>
                  )}
                  {ctrl.type === 'color' && (
                    <div className="flex items-center gap-2">
                      <input
                        id={`studio-${ctrl.key}`}
                        type="color"
                        value={String(val)}
                        onChange={(e) => setControl(ctrl.key, e.target.value)}
                        className="h-8 w-10 cursor-pointer rounded-lg border border-white/15 bg-transparent"
                      />
                      <input
                        id={`studio-${ctrl.key}-hex`}
                        name={`${ctrl.key}-hex`}
                        type="text"
                        aria-label={`${ctrl.label} hex`}
                        value={String(val)}
                        onChange={(e) => setControl(ctrl.key, e.target.value)}
                        className="w-full rounded-lg border border-white/12 bg-[#0a0614] px-2.5 py-1.5 font-mono text-xs text-white"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
