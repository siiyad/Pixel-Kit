import { type TemplateSpec } from '@/lib/catalog';
import { GENERATED_TEMPLATES } from '@/generated/templates-index';
import { GENERATED_WEBSITES } from '@/generated/websites-index';

export function getAllTemplates(): TemplateSpec[] {
  const seen = new Set<string>();
  const combined: TemplateSpec[] = [];

  for (const w of GENERATED_WEBSITES) {
    seen.add(w.slug);
    combined.push(w);
  }
  for (const t of GENERATED_TEMPLATES) {
    if (!seen.has(t.slug)) {
      seen.add(t.slug);
      combined.push(t);
    }
  }
  return combined;
}

export function getTemplateBySlug(slug: string): TemplateSpec | undefined {
  return getAllTemplates().find((t) => t.slug === slug);
}
