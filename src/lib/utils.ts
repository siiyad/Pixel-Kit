import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const SITE_URL = 'https://pixel-kit.pages.dev';
export const REGISTRY_NAMESPACE = '@pixel-kit';

export type FlavorId = 'JS-CSS' | 'JS-TW' | 'TS-CSS' | 'TS-TW';
export type LangChoice = 'JS' | 'TS';
export type StyleChoice = 'CSS' | 'TW';

export function flavorFrom(lang: LangChoice, style: StyleChoice): FlavorId {
  return `${lang}-${style}` as FlavorId;
}

export function splitFlavor(flavor: FlavorId): { lang: LangChoice; style: StyleChoice } {
  const [lang, style] = flavor.split('-') as [LangChoice, StyleChoice];
  return { lang, style };
}
