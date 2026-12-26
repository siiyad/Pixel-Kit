import { notFound } from 'next/navigation';
import { TemplateDetailClient } from '@/components/TemplateDetailClient';
import { getAllTemplates, getTemplateBySlug } from '@/lib/templates';

export function generateStaticParams() {
  return getAllTemplates().map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tpl = getTemplateBySlug(slug);
  if (!tpl) return {};
  return { title: `${tpl.name} Template — Pixel-Kit`, description: tpl.description };
}

export default async function TemplateDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tpl = getTemplateBySlug(slug);
  if (!tpl) notFound();
  return <TemplateDetailClient template={tpl} />;
}
