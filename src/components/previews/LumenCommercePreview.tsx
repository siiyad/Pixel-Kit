'use client';

import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import type { PreviewSectionProps } from './PulseAnalyticsPreview';

const FINISHES = [
  { id: 'obsidian', name: 'Matte Obsidian', swatch: '#18181b', accent: '#3f3f46', price: 349, sku: 'LM-01-BLK' },
  { id: 'titanium', name: 'Raw Titanium', swatch: '#a1a1aa', accent: '#d4d4d8', price: 369, sku: 'LM-01-TI' },
  { id: 'sand', name: 'Warm Sand', swatch: '#d6c7b2', accent: '#e7ddd0', price: 349, sku: 'LM-01-SND' },
];

interface CartItem {
  id: string;
  name: string;
  price: number;
  qty: number;
  swatch: string;
}

export function LumenCommercePreview({ xray, selectedId, onSelectSection }: PreviewSectionProps) {
  const [finishId, setFinishId] = useState(FINISHES[0].id);
  const [qty, setQty] = useState(1);
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);

  const active = FINISHES.find((f) => f.id === finishId) ?? FINISHES[0];
  const cartCount = cart.reduce((acc, i) => acc + i.qty, 0);
  const subtotal = cart.reduce((acc, i) => acc + i.qty * i.price, 0);

  const addToCart = () => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === active.id);
      if (existing) {
        return prev.map((i) => (i.id === active.id ? { ...i, qty: i.qty + qty } : i));
      }
      return [...prev, { id: active.id, name: `Monolith 01 — ${active.name}`, price: active.price, qty, swatch: active.swatch }];
    });
    setCartOpen(true);
  };

  const removeFromCart = (id: string) => setCart((prev) => prev.filter((i) => i.id !== id));

  const ring = (id: string) =>
    xray
      ? `relative cursor-pointer transition ring-2 ring-inset ${
          selectedId === id ? 'ring-amber-600' : 'ring-black/15 hover:ring-amber-600/70'
        }`
      : 'relative';

  const badge = (id: string, label: string) =>
    xray ? (
      <span className="pointer-events-none absolute left-4 top-3 z-40 rounded-full bg-amber-700 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white shadow">
        {label} ({id})
      </span>
    ) : null;

  const pick = (id: string) => {
    if (xray) onSelectSection(id);
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#f6f4ef] text-[#171614]">
      <header
        id="pk-sec-navbar"
        onClick={() => pick('navbar')}
        className={`${ring('navbar')} sticky top-0 z-30 border-b border-black/10 bg-[#f6f4ef]/90 px-6 py-4 backdrop-blur-xl`}
      >
        {badge('navbar', 'Store Header')}
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <span className="font-[family-name:var(--font-display)] text-base font-bold tracking-[-0.04em]">LUMEN</span>
          <nav className="hidden gap-7 text-xs font-medium text-[#5a564f] sm:flex">
            <span>Speakers</span>
            <span>Headphones</span>
            <span>Materials</span>
            <span>Specs</span>
          </nav>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setCartOpen(true);
            }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-black/15 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#171614] transition hover:bg-[#171614] hover:text-white"
          >
            <ShoppingBag className="h-3.5 w-3.5" /> Bag ({cartCount})
          </button>
        </div>
      </header>

      <section id="pk-sec-hero" onClick={() => pick('hero')} className={`${ring('hero')} mx-auto max-w-6xl px-6 py-16 lg:py-24`}>
        {badge('hero', 'Product Showcase')}
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          {/* Sculptural minimal product silhouette */}
          <div className="relative flex aspect-[4/3] items-center justify-center rounded-[2rem] border border-black/10 bg-[#ebe7de] p-8">
            <div
              className="relative flex h-64 w-48 flex-col items-center justify-between rounded-[2rem] p-6 shadow-[0_32px_60px_rgba(0,0,0,0.22)] transition-colors duration-300"
              style={{ backgroundColor: active.swatch }}
            >
              <div
                className="h-24 w-24 rounded-full border-4 transition-colors duration-300"
                style={{ borderColor: active.accent, backgroundColor: 'rgba(0,0,0,0.22)' }}
              />
              <div className="flex w-full items-center justify-between">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                <span className="font-mono text-[10px] tracking-widest text-white/60">{active.sku}</span>
              </div>
              <div
                className="h-14 w-14 rounded-full border-2 transition-colors duration-300"
                style={{ borderColor: active.accent, backgroundColor: 'rgba(0,0,0,0.18)' }}
              />
            </div>
            <span className="absolute bottom-5 left-6 font-mono text-[11px] text-[#5a564f]">
              Anodized Aluminum · 2.1 kg
            </span>
          </div>

          <div className="space-y-6">
            <div>
              <p className="font-mono text-xs text-[#6e675c]">Series 01 · Near-Field Monitor</p>
              <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.06] tracking-[-0.035em] sm:text-5xl">
                Monolith 01
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#5a564f]">
                Machined from a single billet of recycled aluminum with balanced acoustic waveguides and zero-latency wireless pairing.
              </p>
            </div>

            <div className="text-3xl font-bold tracking-tight">${active.price}</div>

            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-[#3c3832]">Finish — {active.name}</div>
              <div className="flex items-center gap-3">
                {FINISHES.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    aria-label={f.name}
                    onClick={(e) => {
                      e.stopPropagation();
                      setFinishId(f.id);
                    }}
                    className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 transition ${
                      f.id === finishId ? 'border-[#171614] scale-105' : 'border-transparent hover:border-black/30'
                    }`}
                  >
                    <span className="h-6 w-6 rounded-full border border-black/15" style={{ backgroundColor: f.swatch }} />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="inline-flex items-center rounded-full border border-black/15 bg-white px-2 py-1">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={(e) => {
                    e.stopPropagation();
                    setQty((q) => Math.max(1, q - 1));
                  }}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full hover:bg-black/5"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-8 text-center font-mono text-sm font-semibold">{qty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={(e) => {
                    e.stopPropagation();
                    setQty((q) => Math.min(9, q + 1));
                  }}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full hover:bg-black/5"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  addToCart();
                }}
                className="cursor-pointer rounded-full bg-[#171614] px-7 py-3 text-sm font-semibold text-[#f6f4ef] transition hover:bg-black"
              >
                Add to Bag — ${active.price * qty}
              </button>
            </div>
          </div>
        </div>
      </section>

      <section id="pk-sec-specs" onClick={() => pick('specs')} className={`${ring('specs')} mx-auto max-w-6xl px-6 pb-20`}>
        {badge('specs', 'Specifications')}
        <h2 className="mb-6 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight">Technical Specifications</h2>
        <div className="divide-y divide-black/10 border-y border-black/10 text-sm">
          {[
            ['Drivers', 'Dual 3.5" anodized woofer + 1" silk-dome tweeter'],
            ['Frequency Range', '42 Hz – 24 kHz (-3 dB)'],
            ['Connectivity', 'USB-C audio, 3.5mm balanced, lossless 5 GHz link'],
            ['Dimensions', '142 × 188 × 126 mm · 2.1 kg per unit'],
          ].map(([k, v]) => (
            <div key={k} className="grid gap-2 py-4 sm:grid-cols-[200px_1fr]">
              <span className="font-mono text-xs text-[#6e675c]">{k}</span>
              <span className="font-medium text-[#171614]">{v}</span>
            </div>
          ))}
        </div>
      </section>

      <footer id="pk-sec-footer" onClick={() => pick('footer')} className={`${ring('footer')} border-t border-black/10 px-6 py-8`}>
        {badge('footer', 'Store Footer')}
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 text-xs text-[#6e675c]">
          <span>Lumen Hardware · Open-Source Storefront Template</span>
          <span className="font-mono">Demo checkout · Built with Pixel-Kit</span>
        </div>
      </footer>

      {/* Interactive Cart Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]" onClick={() => setCartOpen(false)}>
          <div
            className="flex h-full w-full max-w-sm flex-col justify-between bg-[#f6f4ef] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between border-b border-black/10 pb-4">
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold">Your Bag ({cartCount})</h3>
                <button
                  type="button"
                  aria-label="Close bag"
                  onClick={() => setCartOpen(false)}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-black/15"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {cart.length === 0 ? (
                <p className="py-12 text-center text-sm text-[#6e675c]">Your bag is empty. Select a finish and add Monolith 01.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {cart.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-3 rounded-2xl border border-black/10 bg-white p-3.5">
                      <div className="flex items-center gap-3">
                        <span className="h-8 w-8 shrink-0 rounded-lg border border-black/10" style={{ backgroundColor: item.swatch }} />
                        <div>
                          <div className="text-xs font-semibold">{item.name}</div>
                          <div className="font-mono text-[11px] text-[#6e675c]">
                            Qty {item.qty} · ${item.price * item.qty}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => removeFromCart(item.id)}
                        className="cursor-pointer rounded-full p-1.5 text-[#6e675c] hover:bg-black/5 hover:text-[#171614]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="space-y-3 border-t border-black/10 pt-4">
              <div className="flex items-center justify-between text-sm font-semibold">
                <span>Subtotal</span>
                <span className="font-mono">${subtotal}</span>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="w-full cursor-pointer rounded-full bg-[#171614] py-3 text-sm font-semibold text-[#f6f4ef]"
              >
                Continue Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
