import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { CATEGORIES } from '@/lib/catalog';
import { GENERATED_REGISTRY_ORDER } from '@/generated/registry-index';

export default function DocsIndexPage() {
  return (
    <div className="max-w-3xl space-y-8">
      <header className="space-y-3 border-b border-[var(--inset-divider)] pb-7">
        <h1 className="font-[var(--font-sans)] text-[clamp(34px,3.6vw,46px)] font-medium leading-[1.08] tracking-[-0.042em] text-[var(--text-primary)]">
          Introduction
        </h1>
        <p className="text-[15.5px] leading-relaxed text-[var(--text-muted)]">
          Pixel-Kit is a free, MIT open-source animated React component library, interactive browser studio suite, and Git-downloadable website marketplace. Every component ships in four variants — TypeScript or JavaScript, Tailwind CSS v4 or plain CSS — with zero Pro paywalls.
        </p>
        <div className="flex flex-wrap gap-2.5 pt-1">
          <Link href="/components" className="rb-btn-primary h-10 px-4 text-[13.5px]">
            Browse Components ({GENERATED_REGISTRY_ORDER.length})
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/templates" className="rb-btn-ghost h-10 px-4 text-[13.5px]">
            Websites Marketplace
          </Link>
        </div>
      </header>

      <section className="grid gap-3 sm:grid-cols-2">
        {CATEGORIES.map((category) => {
          const count = GENERATED_REGISTRY_ORDER.filter((i) => i.category === category.slug).length;
          const first = GENERATED_REGISTRY_ORDER.find((i) => i.category === category.slug);
          return (
            <Link
              key={category.slug}
              href={first ? `/docs/${first.category}/${first.slug}` : '/docs'}
              className="rb-card-interactive group p-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-[16px] font-medium text-[var(--text-primary)]">{category.label}</h2>
                <span className="rounded-[6px] bg-[var(--code-chip)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                  {count}
                </span>
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-[var(--text-muted)]">{category.description}</p>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
