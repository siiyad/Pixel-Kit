import { ShoppingBag } from 'lucide-react';

export function Navbar({ count, onOpenBag }: { count: number; onOpenBag: () => void }) {
  return (
    <header className="sticky top-0 z-30 border-b border-black/10 bg-[#f6f4ef]/90 px-6 py-4 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between">
        <span className="font-[family-name:var(--font-display)] text-base font-bold tracking-[-0.04em]">LUMEN</span>
        <button type="button" onClick={onOpenBag} className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-black/15 bg-white px-3.5 py-1.5 text-xs font-semibold">
          <ShoppingBag className="h-3.5 w-3.5" /> Bag ({count})
        </button>
      </div>
    </header>
  );
}
