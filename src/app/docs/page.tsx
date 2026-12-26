import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { CATEGORIES } from '@/lib/catalog';
import { GENERATED_REGISTRY_ORDER } from '@/generated/registry-index';

export default function DocsIndexPage() {
  return (
    <div className="max-w-4xl space-y-10">
      <header className="space-y-4 border-b border-white/10 pb-8">
        <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-[-0.03em] text-white">
          Introduction
        </h1>
        <p className="text-base leading-relaxed text-[#a19cb8]">
          Pixel-Kit is a 100% free, MIT open-source animated React component library, interactive browser studio suite, and Git-downloadable website marketplace. Every component ships in four clean variants—TypeScript or JavaScript, Tailwind CSS v4 or plain scoped CSS—with zero Pro paywalls.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <Link href="/components" className="pk-btn-primary">
            Browse Components ({GENERATED_REGISTRY_ORDER.length})
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/templates" className="pk-btn-ghost">
            Websites Marketplace
          </Link>
          <Link href="/docs/mcp" className="pk-btn-ghost">
            MCP &amp; Agent Kit
          </Link>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2">
        {CATEGORIES.map((category) => {
          const count = GENERATED_REGISTRY_ORDER.filter((i) => i.category === category.slug).length;
          const first = GENERATED_REGISTRY_ORDER.find((i) => i.category === category.slug);
          return (
            <Link
              key={category.slug}
              href={first ? `/docs/${first.category}/${first.slug}` : '/docs'}
              className="pk-glass-card group rounded-2xl p-6"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-white">
                  {category.label}
                </h2>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-[#c4b5fd]">
                  {count}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#a19cb8]">{category.description}</p>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
