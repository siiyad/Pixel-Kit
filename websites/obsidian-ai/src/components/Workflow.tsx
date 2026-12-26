const STEPS = [
  ['01', 'Connect', 'Declare typed tools and prompt schemas in version control.'],
  ['02', 'Trace', 'Inspect step inputs, outputs, and latency side by side.'],
  ['03', 'Ship', 'Publish immutable static snapshots across every edge region.'],
];

export function Workflow() {
  return (
    <section id="workflow" className="mx-auto max-w-5xl px-6 py-16">
      <div className="grid gap-4 md:grid-cols-3">
        {STEPS.map(([step, title, desc]) => (
          <div key={step} className="rounded-2xl border border-white/10 bg-[#0d0919] p-6">
            <div className="font-mono text-xs text-[#a78bfa]">Step {step}</div>
            <h3 className="mt-2 text-lg font-semibold">{title}</h3>
            <p className="mt-1.5 text-sm text-[#a19cb8]">{desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
