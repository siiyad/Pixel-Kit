import { Trash2, X } from 'lucide-react';
import type { CartItem } from '@/lib/products';

export function CartDrawer({ open, items, onClose, onRemove }: { open: boolean; items: CartItem[]; onClose: () => void; onRemove: (id: string) => void }) {
  if (!open) return null;
  const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45" onClick={onClose}>
      <div className="flex h-full w-full max-w-sm flex-col justify-between bg-[#f6f4ef] p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div>
          <div className="flex items-center justify-between border-b border-black/10 pb-4"><h3 className="text-lg font-bold">Your Bag</h3><button type="button" onClick={onClose} className="cursor-pointer"><X className="h-4 w-4" /></button></div>
          <div className="mt-4 space-y-3">
            {items.map((i) => (
              <div key={i.id} className="flex items-center justify-between rounded-2xl border border-black/10 bg-white p-3.5 text-xs">
                <span>{i.name} × {i.qty} (${i.price * i.qty})</span>
                <button type="button" onClick={() => onRemove(i.id)} className="cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            ))}
          </div>
        </div>
        <div className="border-t border-black/10 pt-4 text-sm font-semibold flex justify-between"><span>Subtotal</span><span className="font-mono">${subtotal}</span></div>
      </div>
    </div>
  );
}
