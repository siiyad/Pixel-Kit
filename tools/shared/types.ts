export type CategorySlug =
  | 'text-animations'
  | 'animations'
  | 'components'
  | 'micro'
  | 'backgrounds';

export type CategoryInput =
  | 'Backgrounds'
  | 'Text'
  | 'Animations'
  | 'Components'
  | 'Micro'
  | CategorySlug;

export type ControlType = 'range' | 'boolean' | 'select' | 'color' | 'text';

export interface ControlDef {
  key: string;
  label: string;
  type: ControlType;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  options?: string[];
  description?: string;
}

export interface PropDef {
  name: string;
  type: string;
  defaultValue: string;
  description: string;
}

export interface ComponentMeta {
  name: string;
  slug: string;
  category: CategorySlug;
  title: string;
  description: string;
  dependencies: string[];
  stageHint?: 'default' | 'fill' | 'light-safe' | 'tall';
  previewText?: string;
  defaults: Record<string, string | number | boolean>;
  controls: ControlDef[];
  props: PropDef[];
  usageTemplate: string;
  promptNotes: string;
  featured?: boolean;
  source?: {
    mode: 'mit' | 'create' | 'discover';
    repo?: string;
    path?: string;
    license?: string;
    generator: 'gemini' | 'local-procedural';
    createdAt: string;
  };
}

export interface GeneratedComponentBundle {
  meta: ComponentMeta;
  tsTw: string;
  jsTw: string;
  tsCss: string;
  jsCss: string;
  css: string;
  demo: string;
  promptMd: string;
}

export interface VisionCritiqueResult {
  score: number;
  passed: boolean;
  summary: string;
  issues: string[];
  fixInstructions: string;
  evaluatedBy: 'gemini-vision' | 'skipped-no-api-key';
}

export interface MotionDiffMetrics {
  t100VsT900DiffPercent: number;
  t900VsHoverDiffPercent: number;
  t100VsT900ChangedPixels: number;
  t900VsHoverChangedPixels: number;
  totalPixels: number;
  stageWidth: number;
  stageHeight: number;
  nonBlankVariance: number;
  animated: boolean;
}

export interface ComponentVerificationResult {
  ok: boolean;
  consoleErrors: string[];
  pageErrors: string[];
  motion: MotionDiffMetrics | null;
  screenshots: {
    t100: string;
    t900: string;
    hover: string;
  };
  critique: VisionCritiqueResult;
  errors: string[];
}

export interface LicenseCheckResult {
  allowed: boolean;
  repo: string;
  spdxId: string | null;
  reason: string;
  sourcePath?: string;
}

export interface DesignBlueprint {
  slug: string;
  title: string;
  style: string;
  referenceUrl?: string;
  palette: {
    background: string;
    surface: string;
    surfaceAlt: string;
    border: string;
    textPrimary: string;
    textMuted: string;
    accent: string;
    accentSecondary: string;
  };
  fonts: {
    display: string;
    body: string;
    mono: string;
  };
  spacing: {
    sectionPaddingY: number;
    maxContentWidth: number;
    borderRadius: number;
    columns: number;
  };
  sectionHeights: number[];
  selectedComponents: {
    name: string;
    slug: string;
    category: CategorySlug;
    role: 'background' | 'text' | 'interactive' | 'micro' | 'animation';
    defaults: Record<string, string | number | boolean>;
  }[];
  brandCopy: {
    brandName: string;
    tagline: string;
    heroBadge: string;
    heroHeadline: string;
    heroSubcopy: string;
    primaryCta: string;
    secondaryCta: string;
    domain: string;
  };
}

export interface SiteSectionFile {
  id: string;
  label: string;
  file: string;
  summary: string;
  code: string;
  componentsUsed: string[];
}

export interface GeneratedSiteBundle {
  slug: string;
  name: string;
  tagline: string;
  category: string;
  description: string;
  accent: string;
  palette: DesignBlueprint['palette'];
  fonts: DesignBlueprint['fonts'];
  componentsUsed: string[];
  sections: SiteSectionFile[];
  templatePageCode: string;
  promptMd: string;
  generator: 'gemini' | 'local-procedural';
  createdAt: string;
}

export interface ViewportCheckResult {
  viewport: 'desktop' | 'mobile';
  width: number;
  height: number;
  scrollWidth: number;
  innerWidth: number;
  hasOverflow: boolean;
  screenshotPath: string;
}

export interface SiteVerificationResult {
  ok: boolean;
  consoleErrors: string[];
  pageErrors: string[];
  desktop: ViewportCheckResult;
  mobile: ViewportCheckResult;
  critique: VisionCritiqueResult;
  errors: string[];
}

export interface BotDraftEntry {
  id: string;
  kind: 'component' | 'template';
  name: string;
  slug: string;
  category: string;
  branch: string;
  previewUrl: string;
  craftScore: number | null;
  craftEvaluator: 'gemini-vision' | 'skipped-no-api-key';
  generator: 'gemini' | 'local-procedural';
  verified: boolean;
  status: 'draft' | 'pr-opened' | 'local-manifest';
  prUrl?: string;
  prNumber?: number;
  screenshots: string[];
  metrics: Record<string, string | number | boolean>;
  license?: string;
  downloadUrl?: string;
  createdAt: string;
  summary: string;
}

export interface BotManifest {
  version: number;
  updatedAt: string;
  drafts: BotDraftEntry[];
}

export function normalizeCategory(input: string): CategorySlug {
  const clean = input.trim().toLowerCase();
  if (clean === 'backgrounds' || clean === 'background' || clean === 'shaders') return 'backgrounds';
  if (clean === 'text' || clean === 'text-animations' || clean === 'text animations') return 'text-animations';
  if (clean === 'animations' || clean === 'animation' || clean === 'motion') return 'animations';
  if (clean === 'components' || clean === 'component' || clean === 'ui') return 'components';
  if (clean === 'micro' || clean === 'micro-interactions') return 'micro';
  throw new Error(
    `Unknown category "${input}". Expected one of: Backgrounds, Text, Animations, Components, Micro.`
  );
}

export function toPascalCase(raw: string): string {
  return raw
    .replace(/[^a-zA-Z0-9\s-_]/g, ' ')
    .split(/[\s-_]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

export function toKebabCase(raw: string): string {
  return raw
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}
