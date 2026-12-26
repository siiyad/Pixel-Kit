import { notFound } from 'next/navigation';
import { ComponentPlayground } from '@/components/ComponentPlayground';
import { GENERATED_REGISTRY_ORDER } from '@/generated/registry-index';
import { getComponentByRoute, getNeighbors } from '@/lib/registry.server';
import { highlightCode } from '@/lib/shiki';
import type { FlavorId } from '@/lib/utils';

export function generateStaticParams() {
  return GENERATED_REGISTRY_ORDER.map(({ category, slug }) => ({ category, slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  const record = getComponentByRoute(category, slug);
  if (!record) return {};
  return {
    title: `${record.meta.name} — Pixel-Kit`,
    description: record.meta.description,
  };
}

export default async function ComponentDocPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  const record = getComponentByRoute(category, slug);
  if (!record) notFound();

  const flavors: FlavorId[] = ['JS-CSS', 'JS-TW', 'TS-CSS', 'TS-TW'];
  const highlightedEntries = await Promise.all(
    flavors.map(async (f) => [f, await highlightCode(record.sources[f], f.startsWith('TS') ? 'tsx' : 'jsx')] as const)
  );
  const highlightedSources = Object.fromEntries(highlightedEntries) as Record<FlavorId, string>;
  const highlightedCss = record.css ? await highlightCode(record.css, 'css') : '';
  const { prev, next } = getNeighbors(category, slug);

  return (
    <ComponentPlayground
      meta={record.meta}
      sources={record.sources}
      highlightedSources={highlightedSources}
      cssSource={record.css}
      highlightedCss={highlightedCss}
      prev={prev}
      next={next}
    />
  );
}
