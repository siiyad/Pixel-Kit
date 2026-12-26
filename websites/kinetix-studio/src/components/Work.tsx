import { ArrowRight } from 'lucide-react';

const PROJECTS = [
  { name: 'Helios Compute', role: 'Brand & Launch Site', tone: 'from-[#28125c] to-[#0c071b]' },
  { name: 'Vellum Audio', role: 'Design System & WebGL', tone: 'from-[#161a42] to-[#0a0618]' },
  { name: 'Trace Labs', role: 'Interactive Docs Platform', tone: 'from-[#361556] to-[#0b0616]' },
  { name: 'Monolith Cloud', role: 'Product Storytelling', tone: 'from-[#1e153c] to-[#090512]' },
];

export function Work() {
  return (
    <section id="work" className="mx-auto max-w-6xl px-6 py-20">
      <div className="mb-10 flex items-end justify-between">
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight">Selected Work</h2>
        <span className="font-mono text-xs text-[#a19cb8]">04 case studies</span>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        {PROJECTS.map((item) => (
          <article key={item.name} className="group rounded-3xl border border-white/10 bg-[#0d0919] p-5 transition hover:border-[#8b5cf6]/50">
            <div className={`mb-4 flex aspect-[16/10] items-end rounded-2xl bg-gradient-to-br ${item.tone} p-5`}>
              <span className="font-mono text-xs text-white/75">{item.role}</span>
            </div>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">{item.name}</h3>
              <ArrowRight className="h-4 w-4 text-[#a19cb8] transition group-hover:translate-x-1 group-hover:text-white" />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
