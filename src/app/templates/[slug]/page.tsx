import { notFound } from 'next/navigation';
import { TemplateDetailClient } from '@/components/TemplateDetailClient';
import { TEMPLATES } from '@/lib/catalog';

export function generateStaticParams() {
  return TEMPLATES.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tpl = TEMPLATES.find((t) => t.slug === slug);
  if (!tpl) return {};
  return { title: `${tpl.name} Template — Pixel-Kit`, description: tpl.description };
}

export default async function TemplateDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tpl = TEMPLATES.find((t) => t.slug === slug);
  if (!tpl) notFound();
  return <TemplateDetailClient template={tpl} />;
}
