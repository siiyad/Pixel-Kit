'use client';

import { Download, Laptop, Monitor, Smartphone, Upload } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react';

type FrameKind = 'browser' | 'laptop' | 'phone';

const BACKDROPS = [
  { id: 'obsidian', label: 'Obsidian Violet', css: 'radial-gradient(circle at 20% 20%, #5227ff 0%, #1d1042 48%, #060010 100%)', colors: ['#5227ff', '#1d1042', '#060010'] },
  { id: 'aurora', label: 'Midnight Aurora', css: 'linear-gradient(135deg, #0b102c 0%, #3b1c8a 45%, #0f4c75 100%)', colors: ['#0b102c', '#3b1c8a', '#0f4c75'] },
  { id: 'ember', label: 'Plum Dusk', css: 'linear-gradient(135deg, #1b0c2e 0%, #6d28d9 52%, #be185d 100%)', colors: ['#1b0c2e', '#6d28d9', '#be185d'] },
  { id: 'slate', label: 'Carbon Slate', css: 'linear-gradient(135deg, #0b0b12 0%, #242138 55%, #06060b 100%)', colors: ['#0b0b12', '#242138', '#06060b'] },
];

export function CenterStage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [imageName, setImageName] = useState('Built-in sample canvas');
  const [frame, setFrame] = useState<FrameKind>('browser');
  const [backdropId, setBackdropId] = useState(BACKDROPS[0].id);
  const [tiltX, setTiltX] = useState(8);
  const [tiltY, setTiltY] = useState(-10);
  const [padding, setPadding] = useState(64);
  const [shadowDepth, setShadowDepth] = useState(44);
  const [radius, setRadius] = useState(18);
  const [exportMsg, setExportMsg] = useState('');

  const activeBackdrop = BACKDROPS.find((b) => b.id === backdropId) ?? BACKDROPS[0];

  const loadFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        setImage(img);
        setImageName(file.name);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  // Support clipboard image paste anywhere on this tool page
  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const items = event.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const f = item.getAsFile();
          if (f) loadFile(f);
          break;
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, []);

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (f) loadFile(f);
  };

  const handleInput = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) loadFile(f);
  };

  // Render crisp high-res PNG directly with Canvas 2D so export always works with zero CORS/DOM issues
  const exportPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const W = 1600;
    const H = 1000;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Backdrop gradient
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, activeBackdrop.colors[0]);
    g.addColorStop(0.55, activeBackdrop.colors[1]);
    g.addColorStop(1, activeBackdrop.colors[2]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Subtle soft glow
    const halo = ctx.createRadialGradient(W * 0.5, H * 0.45, 40, W * 0.5, H * 0.45, W * 0.5);
    halo.addColorStop(0, 'rgba(255,255,255,0.12)');
    halo.addColorStop(1, 'transparent');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, H);

    const pad = padding * 1.6;
    const maxW = W - pad * 2;
    const maxH = H - pad * 2;
    const fw = frame === 'phone' ? Math.min(430, maxW) : maxW * 0.92;
    const fh = frame === 'phone' ? Math.min(820, maxH) : maxH * 0.88;
    const topChrome = frame === 'browser' ? 48 : frame === 'phone' ? 28 : 26;

    const fx = (W - fw) / 2;
    const fy = (H - fh) / 2;

    // Skew approximation of tilt for export fidelity
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.transform(1, tiltY * 0.0022, tiltX * 0.002, 1, 0, 0);
    ctx.translate(-W / 2, -H / 2);

    ctx.shadowColor = 'rgba(0,0,0,0.68)';
    ctx.shadowBlur = shadowDepth * 1.5;
    ctx.shadowOffsetY = shadowDepth * 0.45;

    ctx.fillStyle = '#0e0b19';
    ctx.beginPath();
    ctx.roundRect(fx, fy, fw, fh, radius);
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Clip inner frame
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(fx, fy, fw, fh, radius);
    ctx.clip();

    if (frame === 'browser') {
      ctx.fillStyle = '#151026';
      ctx.fillRect(fx, fy, fw, topChrome);
      ['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(fx + 26 + i * 20, fy + topChrome / 2, 6, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (frame === 'phone') {
      ctx.fillStyle = '#080511';
      ctx.fillRect(fx, fy, fw, topChrome);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.roundRect(fx + fw / 2 - 44, fy + 10, 88, 10, 5);
      ctx.fill();
    } else {
      ctx.fillStyle = '#141022';
      ctx.fillRect(fx, fy, fw, topChrome);
    }

    const sx = fx;
    const sy = fy + topChrome;
    const sw = fw;
    const sh = fh - topChrome;

    if (image) {
      const ratio = Math.max(sw / image.width, sh / image.height);
      const dw = image.width * ratio;
      const dh = image.height * ratio;
      ctx.drawImage(image, sx + (sw - dw) / 2, sy + (sh - dh) / 2, dw, dh);
    } else {
      const sg = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh);
      sg.addColorStop(0, '#140c2b');
      sg.addColorStop(0.5, '#2b1560');
      sg.addColorStop(1, '#090614');
      ctx.fillStyle = sg;
      ctx.fillRect(sx, sy, sw, sh);
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.font = 'bold 42px sans-serif';
      ctx.fillText('Pixel-Kit Stage', sx + 56, sy + sh * 0.44);
      ctx.fillStyle = 'rgba(196,181,253,0.75)';
      ctx.font = '24px monospace';
      ctx.fillText('Drop or paste any screenshot', sx + 56, sy + sh * 0.54);
    }
    ctx.restore();

    // Laptop base bar
    if (frame === 'laptop') {
      ctx.fillStyle = '#252036';
      ctx.beginPath();
      ctx.roundRect(fx - 36, fy + fh + 2, fw + 72, 18, 8);
      ctx.fill();
    }
    ctx.restore();

    const link = document.createElement('a');
    link.download = `pixel-kit-stage-${frame}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    setExportMsg('PNG exported');
    window.setTimeout(() => setExportMsg(''), 2000);
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-5 pb-24 pt-24 lg:px-7">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--inset-divider)] pb-6">
        <div>
          <h1 className="font-[var(--font-sans)] text-[clamp(32px,3.4vw,44px)] font-medium leading-[1.06] tracking-[-0.042em] text-[var(--text-primary)]">
            Center Stage
          </h1>
          <p className="mt-1.5 text-[14.5px] text-[var(--text-muted)]">
            Drop or paste (<kbd className="rounded-[5px] bg-[var(--code-chip)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text-primary)]">Ctrl+V</kbd>) any screenshot to stage it inside a 3D frame and export locally.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleInput} className="hidden" />
          <button type="button" onClick={() => fileInputRef.current?.click()} className="rb-btn-ghost h-9 px-4 text-[12.5px]">
            <Upload className="h-3.5 w-3.5" />
            Upload Screenshot
          </button>
          <button type="button" onClick={exportPng} className="rb-btn-primary h-9 px-4 text-[12.5px]">
            <Download className="h-3.5 w-3.5" />
            {exportMsg || 'Export PNG'}
          </button>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* Interactive Drop & Preview Stage */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className="relative flex min-h-[520px] items-center justify-center overflow-hidden rounded-[22px] border border-[var(--border-subtle)] transition"
          style={{ background: activeBackdrop.css, padding }}
        >
          <div style={{ perspective: '1200px' }} className="flex w-full items-center justify-center">
            <div
              className="relative overflow-hidden border border-white/20 bg-[#0b0b0c] transition-transform duration-200"
              style={{
                width: frame === 'phone' ? 280 : '100%',
                maxWidth: frame === 'phone' ? 280 : 760,
                borderRadius: radius,
                boxShadow: `0 ${shadowDepth * 0.6}px ${shadowDepth * 1.9}px rgba(0,0,0,0.72)`,
                transform: `rotateX(${tiltX}deg) rotateY(${tiltY}deg)`,
              }}
            >
              {frame === 'browser' && (
                <div className="flex items-center gap-2 border-b border-white/10 bg-[#151517] px-4 py-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="ml-3 truncate rounded-[6px] bg-white/[0.06] px-3 py-0.5 font-mono text-[10px] text-[#a4a4ab]">
                    {imageName}
                  </span>
                </div>
              )}
              {frame === 'phone' && (
                <div className="flex justify-center bg-[#0b0b0c] py-2">
                  <span className="h-2 w-16 rounded-full bg-white/20" />
                </div>
              )}
              {frame === 'laptop' && (
                <div className="flex justify-center bg-[#151517] py-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-white/30" />
                </div>
              )}

              <div className={frame === 'phone' ? 'aspect-[9/16]' : 'aspect-[16/10]'}>
                {image ? (
                  <img src={image.src} alt="Staged screenshot preview" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#151517] via-[#1b1b20] to-[#0b0b0c] p-8 text-center">
                    <div className="text-[26px] font-medium tracking-[-0.04em] text-[#fafafa] sm:text-[32px]">
                      Pixel-Kit Stage
                    </div>
                    <p className="mt-2 max-w-xs font-mono text-[11.5px] text-[#a4a4ab]">
                      Drop an image, upload a file, or press Ctrl+V to frame it in 3D
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
          <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
        </div>

        {/* Right Control Rail */}
        <aside className="rb-card h-fit space-y-5 p-5">
          <div className="space-y-2">
            <div className="text-[12.5px] font-medium text-[var(--text-primary)]">Device Frame</div>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'browser', label: 'Browser', icon: Monitor },
                { id: 'laptop', label: 'Laptop', icon: Laptop },
                { id: 'phone', label: 'Phone', icon: Smartphone },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setFrame(id as FrameKind)}
                  className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-[10px] py-2.5 text-[11px] font-medium transition ${
                    frame === id
                      ? 'bg-[var(--text-primary)] text-[var(--bg-body)]'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] ring-1 ring-[var(--inset-border)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-[12.5px] font-medium text-[var(--text-primary)]">Backdrop</div>
            <div className="grid grid-cols-2 gap-2">
              {BACKDROPS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBackdropId(b.id)}
                  className={`cursor-pointer rounded-[10px] p-1.5 text-left transition ${
                    backdropId === b.id
                      ? 'bg-[var(--bg-elevated)] ring-1 ring-[var(--text-primary)]'
                      : 'bg-[var(--bg-body)] ring-1 ring-[var(--inset-border)] hover:ring-[var(--border-primary)]'
                  }`}
                >
                  <div className="h-8 w-full rounded-[6px]" style={{ background: b.css }} />
                  <div className="mt-1.5 text-[11px] text-[var(--text-secondary)]">{b.label}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 border-t border-[var(--inset-divider)] pt-4">
            {[
              { id: 'tiltX', label: 'Tilt X', value: tiltX, min: -24, max: 24, unit: '°', set: setTiltX },
              { id: 'tiltY', label: 'Tilt Y', value: tiltY, min: -24, max: 24, unit: '°', set: setTiltY },
              { id: 'padding', label: 'Padding', value: padding, min: 20, max: 110, unit: 'px', set: setPadding },
              { id: 'shadow', label: 'Shadow Depth', value: shadowDepth, min: 0, max: 80, unit: 'px', set: setShadowDepth },
              { id: 'radius', label: 'Corner Radius', value: radius, min: 4, max: 32, unit: 'px', set: setRadius },
            ].map((s) => {
              const pct = Math.max(0, Math.min(100, ((s.value - s.min) / (s.max - s.min)) * 100));
              return (
                <div key={s.id} className="rb-scrubber">
                  <div className="rb-scrubber-fill" style={{ width: `${pct}%` }} />
                  <div className="rb-scrubber-ticks" />
                  <div className="rb-scrubber-thumb" style={{ left: `${pct}%` }} />
                  <span className="pointer-events-none relative z-10 text-[12px] text-[var(--text-muted)]">{s.label}</span>
                  <span className="pointer-events-none relative z-10 font-mono text-[11.5px] font-medium text-[var(--text-primary)]">{s.value}{s.unit}</span>
                  <input
                    id={`cs-${s.id}`}
                    aria-label={s.label}
                    type="range"
                    min={s.min}
                    max={s.max}
                    value={s.value}
                    onChange={(e) => s.set(Number(e.target.value))}
                  />
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
