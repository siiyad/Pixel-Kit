const ITEMS = [
  ['01', 'Visual Identity & Direction', 'Typography, color architecture, art direction'],
  ['02', 'Motion Systems', 'Spring choreography, shaders, interactive storytelling'],
  ['03', 'Frontend Engineering', 'Next.js static architecture, Tailwind v4, accessibility'],
];

export function Disciplines() {
  return (
    <section id="disciplines" className="mx-auto max-w-6xl px-6 py-16">
      <h2 className="mb-8 font-[family-name:var(--font-display)] text-2xl font-bold">Disciplines</h2>
      <div className="divide-y divide-white/10 border-y border-white/10">
        {ITEMS.map(([idx, title, desc]) => (
          <div key={idx} className="grid gap-3 py-6 sm:grid-cols-[80px_1fr_1fr] sm:items-center">
            <span className="font-mono text-xs text-[#a78bfa]">{idx}</span>
            <span className="text-lg font-semibold">{title}</span>
            <span className="text-sm text-[#a19cb8]">{desc}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
