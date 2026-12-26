'use client';

import { useState } from 'react';
import { CartDrawer } from '@/components/CartDrawer';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { ProductHero } from '@/components/ProductHero';
import { Specs } from '@/components/Specs';
import { FINISHES, type CartItem } from '@/lib/products';

export default function HomePage() {
  const [finishId, setFinishId] = useState(FINISHES[0].id);
  const [qty, setQty] = useState(1);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [open, setOpen] = useState(false);
  const add = () => {
    const active = FINISHES.find((f) => f.id === finishId) ?? FINISHES[0];
    setCart((prev) => {
      const ex = prev.find((i) => i.id === active.id);
      return ex ? prev.map((i) => (i.id === active.id ? { ...i, qty: i.qty + qty } : i)) : [...prev, { id: active.id, name: `Monolith 01 — ${active.name}`, price: active.price, qty, swatch: active.swatch }];
    });
    setOpen(true);
  };
  return (
    <main className="min-h-screen bg-[#f6f4ef] text-[#171614]">
      <Navbar count={cart.reduce((s, i) => s + i.qty, 0)} onOpenBag={() => setOpen(true)} />
      <ProductHero finishId={finishId} setFinishId={setFinishId} qty={qty} setQty={setQty} onAdd={add} />
      <Specs />
      <Footer />
      <CartDrawer open={open} items={cart} onClose={() => setOpen(false)} onRemove={(id) => setCart((p) => p.filter((i) => i.id !== id))} />
    </main>
  );
}
