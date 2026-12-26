const ROWS = [
  ['Drivers', 'Dual 3.5" anodized woofer + 1" silk-dome tweeter'],
  ['Frequency Range', '42 Hz – 24 kHz (-3 dB)'],
  ['Connectivity', 'USB-C audio, 3.5mm balanced, lossless 5 GHz link'],
  ['Dimensions', '142 × 188 × 126 mm · 2.1 kg per unit'],
];

export function Specs() {
  return (
    <section id="specs" className="mx-auto max-w-6xl px-6 pb-20">
      <h2 className="mb-6 font-[family-name:var(--font-display)] text-2xl font-bold">Technical Specifications</h2>
      <div className="divide-y divide-black/10 border-y border-black/10 text-sm">
        {ROWS.map(([k, v]) => (
          <div key={k} className="grid gap-2 py-4 sm:grid-cols-[200px_1fr]"><span className="font-mono text-xs text-[#6e675c]">{k}</span><span className="font-medium">{v}</span></div>
        ))}
      </div>
    </section>
  );
}
