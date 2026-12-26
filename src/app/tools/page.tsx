import { ArrowRight, Layers, LayoutTemplate, Wand2 } from 'lucide-react';
import Link from 'next/link';
import { GENERATED_COMPONENT_SUMMARIES } from '@/generated/registry-index';

export const metadata = {
  title: 'Tools — Pixel-Kit',
  description: 'Browser-native shader tuning, 3D screenshot mockup staging, and visual landing page composition.',
};

export default function ToolsIndexPage() {
  const bgCount = GENERATED_COMPONENT_SUMMARIES.filter((c) => c.category === 'backgrounds').length;
  const tools = [
    {
      href: '/tools/background-studio',
      title: 'Background Studio',
      description: `Explore all ${bgCount} animated Pixel-Kit backdrops, tune colors, speed, and scale live, and export React TSX or PNG snapshots.`,
      icon: Wand2,
      tag: `${bgCount} Shaders`,
    },
    {
      href: '/tools/center-stage',
      title: 'Center Stage',
      description: 'Drop or paste any screenshot into a browser, laptop, or phone frame with 3D perspective tilt, shadow depth, and PNG export.',
      icon: Layers,
      tag: 'Local Only',
    },
    {
      href: '/builder',
      title: 'Landing Builder',
      description: 'Reorder and customize Pixel-Kit page blocks inside a live canvas preview, then export a complete TSX page or AI build prompt.',
      icon: LayoutTemplate,
      tag: 'TSX Export',
    },
  ];

  return (
    <div className="mx-auto max-w-[1440px] space-y-10 px-5 pb-24 pt-24 lg:px-7">
      <header className="max-w-2xl space-y-2.5 border-b border-[var(--inset-divider)] pb-7">
        <h1 className="font-[var(--font-sans)] text-[clamp(34px,3.6vw,46px)] font-medium leading-[1.06] tracking-[-0.042em] text-[var(--text-primary)]">
          Tools
        </h1>
        <p className="text-[15.5px] leading-relaxed text-[var(--text-muted)]">
          Zero accounts, zero server uploads. Every studio runs directly inside your browser and exports clean code or high-resolution assets.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        {tools.map(({ href, title, description, icon: Icon, tag }) => (
          <Link key={href} href={href} className="rb-card-interactive group flex flex-col justify-between p-6">
            <div>
              <div className="mb-6 flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-[11px] bg-[var(--bg-body)] text-[var(--text-primary)] ring-1 ring-[var(--inset-border)]">
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <span className="rounded-[6px] bg-[var(--code-chip)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                  {tag}
                </span>
              </div>
              <h2 className="text-[18px] font-medium tracking-[-0.02em] text-[var(--text-primary)]">{title}</h2>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--text-muted)]">{description}</p>
            </div>
            <div className="mt-7 inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--text-primary)]">
              Open tool <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
