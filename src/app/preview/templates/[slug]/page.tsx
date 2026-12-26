import { notFound } from 'next/navigation';
import { TemplatePreviewFrame } from '@/components/TemplatePreviewFrame';
import { getAllTemplates, getTemplateBySlug } from '@/lib/templates';

export function generateStaticParams() {
  return getAllTemplates().map((t) => ({ slug: t.slug }));
}

export default async function IsolatedTemplatePreviewPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tpl = getTemplateBySlug(slug);
  if (!tpl) notFound();
  return <TemplatePreviewFrame slug={tpl.slug} />;
}
