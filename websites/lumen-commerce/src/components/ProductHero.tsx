import { Minus, Plus } from 'lucide-react';
import { FINISHES } from '@/lib/products';

export function ProductHero({ finishId, setFinishId, qty, setQty, onAdd }: { finishId: string; setFinishId: (id: string) => void; qty: number; setQty: (fn: (q: number) => number) => void; onAdd: () => void }) {
  const active = FINISHES.find((f) => f.id === finishId) ?? FINISHES[0];
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:py-24">
      <div className="relative flex aspect-[4/3] items-center justify-center rounded-[2rem] border border-black/10 bg-[#ebe7de] p-8">
        <div className="flex h-64 w-48 flex-col items-center justify-between rounded-[2rem] p-6 shadow-[0_32px_60px_rgba(0,0,0,0.22)] transition-colors duration-300" style={{ backgroundColor: active.swatch }}>
          <div className="h-24 w-24 rounded-full border-4" style={{ borderColor: active.accent, backgroundColor: 'rgba(0,0,0,0.22)' }} />
          <span className="font-mono text-[10px] tracking-widest text-white/60">{active.sku}</span>
          <div className="h-14 w-14 rounded-full border-2" style={{ borderColor: active.accent, backgroundColor: 'rgba(0,0,0,0.18)' }} />
        </div>
      </div>
      <div className="space-y-6">
        <div><p className="font-mono text-xs text-[#6e675c]">Series 01 · Near-Field Monitor</p><h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold tracking-[-0.035em] sm:text-5xl">Monolith 01</h1><p className="mt-3 text-sm leading-relaxed text-[#5a564f]">Machined from recycled aluminum with balanced acoustic waveguides.</p></div>
        <div className="text-3xl font-bold">${active.price}</div>
        <div className="flex items-center gap-3">
          {FINISHES.map((f) => (
            <button key={f.id} type="button" aria-label={f.name} onClick={() => setFinishId(f.id)} className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 ${f.id === finishId ? 'border-[#171614]' : 'border-transparent'}`}><span className="h-6 w-6 rounded-full border border-black/15" style={{ backgroundColor: f.swatch }} /></button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center rounded-full border border-black/15 bg-white px-2 py-1">
            <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="flex h-8 w-8 cursor-pointer items-center justify-center"><Minus className="h-3.5 w-3.5" /></button>
            <span className="w-8 text-center font-mono text-sm font-semibold">{qty}</span>
            <button type="button" onClick={() => setQty((q) => Math.min(9, q + 1))} className="flex h-8 w-8 cursor-pointer items-center justify-center"><Plus className="h-3.5 w-3.5" /></button>
          </div>
          <button type="button" onClick={onAdd} className="cursor-pointer rounded-full bg-[#171614] px-7 py-3 text-sm font-semibold text-[#f6f4ef]">Add to Bag — ${active.price * qty}</button>
        </div>
      </div>
    </section>
  );
}
