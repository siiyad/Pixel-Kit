export const FINISHES = [
  { id: 'obsidian', name: 'Matte Obsidian', swatch: '#18181b', accent: '#3f3f46', price: 349, sku: 'LM-01-BLK' },
  { id: 'titanium', name: 'Raw Titanium', swatch: '#a1a1aa', accent: '#d4d4d8', price: 369, sku: 'LM-01-TI' },
  { id: 'sand', name: 'Warm Sand', swatch: '#d6c7b2', accent: '#e7ddd0', price: 349, sku: 'LM-01-SND' },
];

export interface CartItem { id: string; name: string; price: number; qty: number; swatch: string; }
