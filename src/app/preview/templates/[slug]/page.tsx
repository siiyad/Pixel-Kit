import { notFound } from 'next/navigation';
import { TemplatePreviewFrame } from '@/components/TemplatePreviewFrame';
import { TEMPLATES } from '@/lib/catalog';

export function generateStaticParams() {
  return TEMPLATES.map((t) => ({ slug: t.slug }));
}

export default async function IsolatedTemplatePreviewPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tpl = TEMPLATES.find((t) => t.slug === slug);
  if (!tpl) notFound();
  return <TemplatePreviewFrame slug={tpl.slug} />;
}
