'use client';

import { ArrowUpRight, Check, Copy, GripHorizontal, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { GradientWavesCanvas } from './GradientWavesCanvas';
import { useToast } from './Toast';

interface StagePreset {
  id: string;
  name: string;
  waveColor: string;
  secondaryColor: string;
  swatches: [string, string, string];
  amplitude: number;
  swell: number;
  lightAngle: number;
  speed: number;
  meta: string;
}

const PRESETS: StagePreset[] = [
  {
    id: 'dusk',
    name: 'Dusk',
    waveColor: '#7c3aed',
    secondaryColor: '#e9d5ff',
    swatches: ['#4c1d95', '#a855f7', '#fafafa'],
    amplitude: 2.5,
    swell: 35,
    lightAngle: 120,
    speed: 0.45,
    meta: 'amplitude 2.5 · swell 35',
  },
  {
    id: 'ocean',
    name: 'Ocean',
    waveColor: '#1d4ed8',
    secondaryColor: '#93c5fd',
    swatches: ['#0f172a', '#2563eb', '#93c5fd'],
    amplitude: 1.8,
    swell: 25,
    lightAngle: 95,
    speed: 0.4,
    meta: 'amplitude 1.8 · swell 25',
  },
  {
    id: 'dune',
    name: 'Dune',
    waveColor: '#c2410c',
    secondaryColor: '#fde68a',
    swatches: ['#7c2d12', '#f97316', '#fde68a'],
    amplitude: 3.2,
    swell: 40,
    lightAngle: 145,
    speed: 0.32,
    meta: 'amplitude 3.2 · swell 40',
  },
  {
    id: 'silk',
    name: 'Silk',
    waveColor: '#52525b',
    secondaryColor: '#f4f4f5',
    swatches: ['#18181b', '#71717a', '#fafafa'],
    amplitude: 2.2,
    swell: 30,
    lightAngle: 110,
    speed: 0.35,
    meta: 'amplitude 2.2 · swell 30',
  },
  {
    id: 'aurora',
    name: 'Aurora',
    waveColor: '#059669',
    secondaryColor: '#6ee7b7',
    swatches: ['#064e3b', '#10b981', '#6ee7b7'],
    amplitude: 2.6,
    swell: 38,
    lightAngle: 165,
    speed: 0.48,
    meta: 'amplitude 2.6 · swell 38',
  },
];

function InlineScrubber({
  value,
  min,
  max,
  step = 0.1,
  decimals = 1,
  onChange,
  label,
}: {
  value: number;
  min: number;
  max: number;
  step?: number;
  decimals?: number;
  onChange: (n: number) => void;
  label: string;
}) {
  const dragRef = useRef<{ startX: number; startVal: number } | null>(null);

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { startX: e.clientX, startVal: value };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const range = max - min;
    const raw = dragRef.current.startVal + (dx / 120) * range;
    const snapped = Math.round(raw / step) * step;
    onChange(Number(Math.max(min, Math.min(max, snapped)).toFixed(decimals)));
  };

  const onPointerUp = () => {
    dragRef.current = null;
  };

  return (
    <button
      type="button"
      title={`Drag horizontally to scrub ${label}`}
      aria-label={`Scrub ${label}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className="cursor-ew-resize rounded-[4px] border-b border-dashed border-white/35 px-0.5 text-[#fafafa] transition hover:bg-white/10"
    >
      {decimals === 0 ? Math.round(value) : value.toFixed(decimals)}
    </button>
  );
}

export function HeroInteractiveStage() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const { notify } = useToast();

  const [presetId, setPresetId] = useState(PRESETS[0].id);
  const [waveColor, setWaveColor] = useState(PRESETS[0].waveColor);
  const [secondaryColor, setSecondaryColor] = useState(PRESETS[0].secondaryColor);
  const [amplitude, setAmplitude] = useState(PRESETS[0].amplitude);
  const [swell, setSwell] = useState(PRESETS[0].swell);
  const [lightAngle, setLightAngle] = useState(PRESETS[0].lightAngle);
  const [speed, setSpeed] = useState(PRESETS[0].speed);

  const [termMode, setTermMode] = useState<'component' | 'website'>('component');
  const [typedLen, setTypedLen] = useState(999);
  const [copied, setCopied] = useState(false);
  const [zOrder, setZOrder] = useState<Record<string, number>>({ code: 2, term: 3, presets: 4 });
  const topZ = useRef(5);
  const [dragKey, setDragKey] = useState(0);

  const cmd =
    termMode === 'component'
      ? 'npx shadcn@latest add @pixel-kit/VelvetAurora-TS-TW'
      : 'npx degit siiyad/Pixel-Kit/websites/obsidian-ai my-site';

  useEffect(() => {
    if (typedLen >= cmd.length) return;
    const id = window.setTimeout(() => {
      setTypedLen((prev) => Math.min(cmd.length, prev + 2));
    }, 18);
    return () => window.clearTimeout(id);
  }, [typedLen, cmd.length]);

  const switchTermMode = (mode: 'component' | 'website') => {
    setTermMode(mode);
    setTypedLen(0);
  };

  const bringToFront = (win: 'code' | 'term' | 'presets') => {
    topZ.current += 1;
    setZOrder((prev) => ({ ...prev, [win]: topZ.current }));
  };

  const applyPreset = (p: StagePreset) => {
    setPresetId(p.id);
    setWaveColor(p.waveColor);
    setSecondaryColor(p.secondaryColor);
    setAmplitude(p.amplitude);
    setSwell(p.swell);
    setLightAngle(p.lightAngle);
    setSpeed(p.speed);
  };

  const copyCmd = async () => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopied(true);
      notify('Command copied to clipboard');
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  const resetLayout = () => {
    setDragKey((k) => k + 1);
    applyPreset(PRESETS[0]);
  };

  return (
    <div className="relative mx-auto mt-14 w-full max-w-[1324px] overflow-hidden rounded-[28px] border-[6px] border-[var(--bg-card)] bg-[#0b0b0c] shadow-[0_32px_90px_rgba(0,0,0,0.5)]">
      <div
        ref={stageRef}
        className="relative min-h-[540px] w-full overflow-hidden p-5 sm:p-8 lg:min-h-[620px]"
      >
        {/* Pure GPU WebGL Interactive Satin Waves */}
        <div className="absolute inset-0">
          <GradientWavesCanvas
            waveColor={waveColor}
            secondaryColor={secondaryColor}
            amplitude={amplitude}
            swell={swell}
            lightAngle={lightAngle}
            speed={speed}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,transparent_18%,rgba(11,11,12,0.45)_100%)]"
          />
        </div>

        {/* Subtle interaction hint & reset button */}
        <div className="pointer-events-none relative z-10 mb-3 flex items-center justify-between text-[11px] text-white/65">
          <span className="rounded-[7px] bg-black/40 px-2.5 py-1 font-mono backdrop-blur-sm">
            Drag windows · Scrub code numbers · Click wave
          </span>
          <button
            type="button"
            onClick={resetLayout}
            className="pointer-events-auto inline-flex cursor-pointer items-center gap-1 rounded-[7px] bg-black/45 px-2.5 py-1 font-mono text-white/80 transition hover:bg-black/70 hover:text-white"
          >
            <RotateCcw className="h-3 w-3" /> Reset stage
          </button>
        </div>

        {/* 3 Draggable Floating Windows */}
        <div
          key={dragKey}
          className="relative z-10 grid gap-5 lg:grid-cols-[minmax(0,1.22fr)_minmax(0,0.88fr)] lg:items-start"
        >
          {/* Window 1: Hero.tsx Live Editable Code */}
          <motion.div
            drag
            dragConstraints={stageRef}
            dragElastic={0.08}
            dragMomentum={false}
            onPointerDown={() => bringToFront('code')}
            style={{ zIndex: zOrder.code }}
            className="min-w-0 overflow-hidden rounded-[18px] border border-white/[0.1] bg-[#16161a]/92 shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
          >
            <div className="flex cursor-grab items-center justify-between border-b border-white/[0.07] px-4 py-2.5 text-[12px] text-[#a4a4ab] active:cursor-grabbing">
              <span className="inline-flex items-center gap-2 font-medium text-[#e4e4e7]">
                <GripHorizontal className="h-3.5 w-3.5 text-white/30" />
                Hero.tsx
              </span>
              <span className="font-mono text-[11px] text-[#7c7c85]">drag props to tune</span>
            </div>
            <pre
              onPointerDown={(e) => e.stopPropagation()}
              className="overflow-x-auto p-5 font-mono text-[12.5px] leading-[1.9] text-[#a4a4ab]"
            >
              <code>
                <span className="mr-3 select-none text-[#5a5a63]">1</span>
                <span className="text-[#fafafa]">import</span> GradientWaves <span className="text-[#fafafa]">from</span>{' '}
                <span className="text-[#d6d6dc]">&apos;./GradientWaves&apos;</span>;{'\n'}
                <span className="mr-3 select-none text-[#5a5a63]">2</span>
                {'\n'}
                <span className="mr-3 select-none text-[#5a5a63]">3</span>
                <span className="text-[#fafafa]">export default function</span> Hero() {'{\n'}
                <span className="mr-3 select-none text-[#5a5a63]">4</span>
                {'  '}
                <span className="text-[#fafafa]">return</span> ({'\n'}
                <span className="mr-3 select-none text-[#5a5a63]">5</span>
                {'    '}&lt;<span className="text-[#fafafa]">GradientWaves</span>
                {'\n'}
                <span className="mr-3 select-none text-[#5a5a63]">6</span>
                {'      '}waveColor=
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-[5px] border border-dashed border-white/30 bg-white/[0.04] px-1.5 py-0.5 align-middle text-[#fafafa] transition hover:bg-white/[0.09]">
                  <input
                    type="color"
                    aria-label="Wave color"
                    value={waveColor}
                    onChange={(e) => {
                      setWaveColor(e.target.value);
                      setPresetId('custom');
                    }}
                    className="h-3 w-3 cursor-pointer appearance-none rounded-[3px] border-0 bg-transparent p-0"
                  />
                  &quot;{waveColor}&quot;
                </label>
                {'\n'}
                <span className="mr-3 select-none text-[#5a5a63]">7</span>
                {'      '}amplitude={'{'}
                <InlineScrubber
                  label="amplitude"
                  value={amplitude}
                  min={0.5}
                  max={4.5}
                  step={0.1}
                  onChange={(v) => {
                    setAmplitude(v);
                    setPresetId('custom');
                  }}
                />
                {'}'}
                {'\n'}
                <span className="mr-3 select-none text-[#5a5a63]">8</span>
                {'      '}swell={'{'}
                <InlineScrubber
                  label="swell"
                  value={swell}
                  min={5}
                  max={60}
                  step={1}
                  decimals={0}
                  onChange={(v) => {
                    setSwell(v);
                    setPresetId('custom');
                  }}
                />
                {'}'}
                {'\n'}
                <span className="mr-3 select-none text-[#5a5a63]">9</span>
                {'      '}lightAngle={'{'}
                <InlineScrubber
                  label="lightAngle"
                  value={lightAngle}
                  min={0}
                  max={360}
                  step={5}
                  decimals={0}
                  onChange={(v) => {
                    setLightAngle(v);
                    setPresetId('custom');
                  }}
                />
                {'}'}
                {'\n'}
                <span className="mr-3 select-none text-[#5a5a63]">10</span>
                {'     '}speed={'{'}
                <InlineScrubber
                  label="speed"
                  value={speed}
                  min={0.1}
                  max={1.4}
                  step={0.05}
                  decimals={2}
                  onChange={(v) => {
                    setSpeed(v);
                    setPresetId('custom');
                  }}
                />
                {'}'}
                {'\n'}
                <span className="mr-3 select-none text-[#5a5a63]">11</span>
                {'   '}/&gt;{'\n'}
                <span className="mr-3 select-none text-[#5a5a63]">12</span>
                {' '});{'\n'}
                <span className="mr-3 select-none text-[#5a5a63]">13</span>
                {'}'}
              </code>
            </pre>
          </motion.div>

          {/* Right Column: Terminal + Presets */}
          <div className="flex min-w-0 flex-col gap-5">
            {/* Window 2: Terminal */}
            <motion.div
              drag
              dragConstraints={stageRef}
              dragElastic={0.08}
              dragMomentum={false}
              onPointerDown={() => bringToFront('term')}
              style={{ zIndex: zOrder.term }}
              className="overflow-hidden rounded-[18px] border border-white/[0.1] bg-[#16161a]/92 shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
            >
              <div className="flex cursor-grab items-center justify-between border-b border-white/[0.07] px-3.5 py-2 active:cursor-grabbing">
                <div className="inline-flex items-center gap-1" onPointerDown={(e) => e.stopPropagation()}>
                  {([
                    ['component', 'Terminal'],
                    ['website', 'Git Website'],
                  ] as const).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => switchTermMode(key)}
                      className={`cursor-pointer rounded-[7px] px-2.5 py-1 text-[11.5px] font-medium transition ${
                        termMode === key ? 'bg-white/[0.1] text-[#fafafa]' : 'text-[#a4a4ab] hover:text-[#fafafa]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => void copyCmd()}
                  aria-label="Copy terminal command"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] text-[#a4a4ab] transition hover:bg-white/[0.08] hover:text-white"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-[#4ade80]" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
              <div className="space-y-2 p-4 font-mono text-[12px] text-[#fafafa]">
                <div className="flex items-center gap-2 overflow-x-auto whitespace-nowrap">
                  <span className="select-none text-[#7c7c85]">$</span>
                  <span>
                    {cmd.slice(0, typedLen)}
                    {typedLen < cmd.length && (
                      <span className="ml-0.5 inline-block h-3.5 w-1.5 bg-[#fafafa] align-middle" />
                    )}
                  </span>
                </div>
                {typedLen >= cmd.length && (
                  <div className="space-y-0.5 text-[11.5px] text-[#a4a4ab]">
                    {termMode === 'component' ? (
                      <>
                        <div className="text-[#4ade80]">✓ Checking @pixel-kit registry.</div>
                        <div className="text-[#4ade80]">✓ Installed components/pixel-kit/VelvetAurora.tsx</div>
                      </>
                    ) : (
                      <>
                        <div className="text-[#4ade80]">✓ Cloned siiyad/Pixel-Kit/websites/obsidian-ai</div>
                        <div>  19 files ready · MIT License</div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </motion.div>

            {/* Window 3: Presets */}
            <motion.div
              drag
              dragConstraints={stageRef}
              dragElastic={0.08}
              dragMomentum={false}
              onPointerDown={() => bringToFront('presets')}
              style={{ zIndex: zOrder.presets }}
              className="overflow-hidden rounded-[18px] border border-white/[0.1] bg-[#16161a]/92 shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
            >
              <div className="flex cursor-grab items-center justify-center gap-1.5 border-b border-white/[0.07] px-4 py-2.5 text-[12px] font-medium text-[#d6d6dc] active:cursor-grabbing">
                <GripHorizontal className="h-3.5 w-3.5 text-white/30" />
                Presets
              </div>
              <div className="space-y-1 p-2" onPointerDown={(e) => e.stopPropagation()}>
                {PRESETS.map((p) => {
                  const active = p.id === presetId;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyPreset(p)}
                      className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-[10px] px-3 py-2 text-left transition ${
                        active ? 'bg-white/[0.1] ring-1 ring-white/[0.14]' : 'hover:bg-white/[0.05]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="flex -space-x-1">
                          {p.swatches.map((hex) => (
                            <span
                              key={hex}
                              className="h-3.5 w-3.5 rounded-full ring-1 ring-[#16161a]"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </span>
                        <span className="text-[13px] font-medium text-[#fafafa]">{p.name}</span>
                      </span>
                      <span className="font-mono text-[11px] text-[#8a8a93]">{p.meta}</span>
                    </button>
                  );
                })}
              </div>
              <div
                onPointerDown={(e) => e.stopPropagation()}
                className="border-t border-white/[0.07] px-4 py-2.5"
              >
                <Link
                  href="/tools/background-studio"
                  className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#a4a4ab] transition hover:text-[#fafafa]"
                >
                  Open in Background Studio
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
