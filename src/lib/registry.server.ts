import fs from 'node:fs';
import path from 'node:path';
import { type CategorySlug, type ComponentMeta } from './catalog';
import { GENERATED_REGISTRY_ORDER } from '@/generated/registry-index';
import type { FlavorId } from './utils';

const REGISTRY_ROOT = path.join(process.cwd(), 'src', 'registry');

export interface RegistryRecord {
  meta: ComponentMeta;
  sources: Record<FlavorId, string>;
  css: string;
}

let cache: RegistryRecord[] | null = null;

function readText(filePath: string): string {
  return fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf8') : '';
}

export function getAllComponents(): RegistryRecord[] {
  if (cache && process.env.NODE_ENV === 'production') {
    return cache;
  }

  const records: RegistryRecord[] = GENERATED_REGISTRY_ORDER.map(({ category, name }) => {
    const dir = path.join(REGISTRY_ROOT, category, name);
    const meta = JSON.parse(readText(path.join(dir, 'meta.json'))) as ComponentMeta;
    const sources: Record<FlavorId, string> = {
      'JS-CSS': readText(path.join(dir, 'JS-CSS.jsx')),
      'JS-TW': readText(path.join(dir, 'JS-TW.jsx')),
      'TS-CSS': readText(path.join(dir, 'TS-CSS.tsx')),
      'TS-TW': readText(path.join(dir, 'TS-TW.tsx')),
    };
    const css = readText(path.join(dir, `${name}.css`));
    return { meta, sources, css };
  });

  if (process.env.NODE_ENV === 'production') {
    cache = records;
  }
  return records;
}

export function getComponentByRoute(category: string, slug: string): RegistryRecord | undefined {
  return getAllComponents().find((r) => r.meta.category === category && r.meta.slug === slug);
}

export function getComponentsByCategory(category: CategorySlug): ComponentMeta[] {
  return getAllComponents()
    .filter((r) => r.meta.category === category)
    .map((r) => r.meta);
}

export function getAllMetas(): ComponentMeta[] {
  return getAllComponents().map((r) => r.meta);
}

export function getNeighbors(category: string, slug: string): { prev: ComponentMeta | null; next: ComponentMeta | null } {
  const all = getAllMetas();
  const idx = all.findIndex((m) => m.category === category && m.slug === slug);
  return {
    prev: idx > 0 ? all[idx - 1] : null,
    next: idx >= 0 && idx < all.length - 1 ? all[idx + 1] : null,
  };
}
