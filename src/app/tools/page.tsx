import { ArrowRight, Layers, LayoutTemplate, Wand2 } from 'lucide-react';
import Link from 'next/link';
import { GENERATED_COMPONENT_SUMMARIES } from '@/generated/registry-index';

export const metadata = {
  title: 'Tools & Studios — Pixel-Kit',
  description: 'Browser-native shader tuning, 3D screenshot mockup staging, and visual landing page composition.',
};

export default function ToolsIndexPage() {
  const bgCount = GENERATED_COMPONENT_SUMMARIES.filter((c) => c.category === 'backgrounds').length;
  const tools = [
    {
      href: '/tools/background-studio',
      title: 'Background Studio',
      description: `Explore all ${bgCount} animated Pixel-Kit backdrops, jump between curated presets, tune colors, speed, scale, and noise live, and export React TSX or PNG snapshots.`,
      icon: Wand2,
      tag: `${bgCount} Shaders`,
    },
    {
      href: '/tools/center-stage',
      title: 'Center Stage',
      description: 'Drop or paste any screenshot into a browser, laptop, or phone mockup with 3D perspective tilt, shadow depth, backdrop gradients, and crisp PNG export.',
      icon: Layers,
      tag: 'Local Only',
    },
    {
      href: '/builder',
      title: 'Landing Builder',
      description: 'Drag, reorder, and customize Pixel-Kit page blocks inside a live canvas preview, then export a complete TSX page or an AI build prompt.',
      icon: LayoutTemplate,
      tag: 'TSX Generator',
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-6 pb-28 pt-32">
      <header className="max-w-2xl space-y-3">
        <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
          Interactive browser studios
        </h1>
        <p className="text-base leading-relaxed text-[#a19cb8]">
          Zero accounts, zero server uploads. Every studio runs directly inside your browser and exports clean code or high-resolution assets instantly.
        </p>
      </header>

      <div className="grid gap-5 md:grid-cols-3">
        {tools.map(({ href, title, description, icon: Icon, tag }) => (
          <Link key={href} href={href} className="pk-glass-card group flex flex-col justify-between rounded-3xl p-7">
            <div>
              <div className="mb-6 flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#8b5cf6]/30 bg-[#8b5cf6]/15 text-[#c4b5fd]">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-[#a19cb8]">
                  {tag}
                </span>
              </div>
              <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-white">{title}</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#a19cb8]">{description}</p>
            </div>
            <div className="mt-7 inline-flex items-center gap-1.5 text-sm font-medium text-[#c4b5fd] group-hover:text-white">
              Open tool <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
