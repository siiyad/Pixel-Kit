export type CategorySlug =
  | 'text-animations'
  | 'animations'
  | 'components'
  | 'micro'
  | 'backgrounds';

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
}

export interface CategoryInfo {
  slug: CategorySlug;
  label: string;
  shortLabel: string;
  description: string;
}

export const CATEGORIES: CategoryInfo[] = [
  {
    slug: 'text-animations',
    label: 'Text Animations',
    shortLabel: 'Text',
    description: 'Staggered reveals, optical blurs, cipher scrambles, specular sweeps, and rotating headline slots.',
  },
  {
    slug: 'animations',
    label: 'Animations',
    shortLabel: 'Motion',
    description: 'Scroll-triggered choreography, magnetic attraction, radial spotlight surfaces, and 3D perspective tilt.',
  },
  {
    slug: 'components',
    label: 'Components',
    shortLabel: 'UI',
    description: 'Interactive docks, spotlight bento grids, spring carousels, shared-layout tabs, fanned decks, and folders.',
  },
  {
    slug: 'micro',
    label: 'Micro',
    shortLabel: 'Micro',
    description: 'Tactile micro-interactions built for command bars, toggles, magnetic buttons, and compact loaders.',
  },
  {
    slug: 'backgrounds',
    label: 'Backgrounds',
    shortLabel: 'Shaders',
    description: 'GPU-friendly animated Canvas, WebGL2, and CSS shader backdrops tuned for dark-glass product surfaces.',
  },
];

export const GET_STARTED_LINKS = [
  { label: 'Introduction', href: '/docs/get-started/introduction', slug: 'introduction' },
  { label: 'Installation', href: '/docs/get-started/installation', slug: 'installation' },
  { label: 'MCP & AI Agents', href: '/docs/mcp', slug: 'mcp' },
];

export const TOOL_ITEMS = [
  {
    slug: 'background-studio',
    href: '/tools/background-studio',
    title: 'Background Studio',
    shortLabel: 'Live shader & canvas tuner',
    description: 'Browse every animated Pixel-Kit backdrop, dial speed, palette, scale, and noise live, then export React JSX or a high-res PNG snapshot.',
  },
  {
    slug: 'center-stage',
    href: '/tools/center-stage',
    title: 'Center Stage',
    shortLabel: '3D mockup screenshot studio',
    description: 'Drop or paste any screenshot into a browser, laptop, or phone frame with 3D tilt, ambient backdrop gradients, shadow depth, and instant PNG export.',
  },
];

export interface TemplateCloneCommands {
  degit: string;
  gitSparseBash: string;
  gitSparsePowerShell: string;
  gitStandalone?: string;
  curlZip: string;
  gitUrl: string;
  gitBranchUrl: string;
}

export interface TemplateSpec {
  slug: string;
  name: string;
  tagline: string;
  category: string;
  description: string;
  accent: string;
  theme?: 'dark' | 'light';
  license?: string;
  stack?: string[];
  features?: string[];
  componentsUsed?: string[];
  gitPath?: string;
  gitRepo?: string;
  fileCount?: number;
  zipSizeBytes?: number;
  cloneCommands?: TemplateCloneCommands;
  promptMd?: string;
  isGenerated?: boolean;
  sections: {
    id: string;
    label: string;
    summary: string;
    file?: string;
    code?: string;
  }[];
}

export const TEMPLATES: TemplateSpec[] = [
  {
    slug: 'obsidian-ai',
    name: 'Obsidian AI SaaS',
    tagline: 'Dark-glass product launch site for an AI infrastructure platform',
    category: 'AI / SaaS',
    description: 'A complete multi-section marketing site combining Aurora shader backdrops, SplitText headlines, MagicBento capabilities, interactive pricing toggles, and clean documentation CTAs.',
    accent: '#8b5cf6',
    sections: [
      { id: 'navbar', label: 'Floating Navbar', summary: 'Centered translucent pill header with section anchors and primary action.' },
      { id: 'hero', label: 'Aurora Hero', summary: 'Full-bleed aurora field with animated display title, release pill, and dual CTAs.' },
      { id: 'bento', label: 'Capability Bento', summary: 'Four-tile spotlight bento grid with live latency bars and deployment telemetry.' },
      { id: 'workflow', label: 'Pipeline Strip', summary: 'Three-stage execution workflow strip with monospaced step indicators.' },
      { id: 'pricing', label: 'Tiered Pricing', summary: 'Monthly and annual billing toggle across three transparent plans.' },
      { id: 'footer', label: 'Minimal Footer', summary: 'Clean multi-column footer with brand mark, registry links, and status link.' },
    ],
  },
  {
    slug: 'kinetix-studio',
    name: 'Kinetix Creative Studio',
    tagline: 'Editorial motion showcase for a design and engineering studio',
    category: 'Creative Agency',
    description: 'High-contrast studio site built around woven Silk shaders, Kinetic typography, asymmetric case study cards, interactive capability rows, and a direct booking footer.',
    accent: '#a78bfa',
    sections: [
      { id: 'navbar', label: 'Studio Header', summary: 'Minimal sticky wordmark and pill navigation tailored for editorial pacing.' },
      { id: 'hero', label: 'Silk Hero', summary: 'Fluid diagonal silk canvas behind oversized typography and studio thesis.' },
      { id: 'work', label: 'Selected Work', summary: 'Asymmetric 2-column project gallery with tilt hover states and discipline tags.' },
      { id: 'capabilities', label: 'Discipline Index', summary: 'Hairline-divided interactive capability list with expandable deliverables.' },
      { id: 'cta', label: 'Engagement Band', summary: 'Full-width booking invitation with copyable studio email micro-interaction.' },
      { id: 'footer', label: 'Studio Footer', summary: 'Compact colophon with timezone readout and social directory.' },
    ],
  },
];

export const REGISTRY_ORDER: { category: CategorySlug; name: string; slug: string }[] = [
  // Text Animations
  { category: 'text-animations', name: 'SplitText', slug: 'split-text' },
  { category: 'text-animations', name: 'BlurText', slug: 'blur-text' },
  { category: 'text-animations', name: 'DecryptedText', slug: 'decrypted-text' },
  { category: 'text-animations', name: 'ShinyText', slug: 'shiny-text' },
  { category: 'text-animations', name: 'RotatingText', slug: 'rotating-text' },
  // Animations
  { category: 'animations', name: 'AnimatedContent', slug: 'animated-content' },
  { category: 'animations', name: 'FadeContent', slug: 'fade-content' },
  { category: 'animations', name: 'Magnet', slug: 'magnet' },
  { category: 'animations', name: 'SpotlightCard', slug: 'spotlight-card' },
  { category: 'animations', name: 'TiltCard', slug: 'tilt-card' },
  // Components
  { category: 'components', name: 'Dock', slug: 'dock' },
  { category: 'components', name: 'MagicBento', slug: 'magic-bento' },
  { category: 'components', name: 'Carousel', slug: 'carousel' },
  { category: 'components', name: 'AnimatedTabs', slug: 'animated-tabs' },
  { category: 'components', name: 'BounceCards', slug: 'bounce-cards' },
  { category: 'components', name: 'Folder', slug: 'folder' },
  // Micro
  { category: 'micro', name: 'MagneticButton', slug: 'magnetic-button' },
  { category: 'micro', name: 'ElasticToggle', slug: 'elastic-toggle' },
  { category: 'micro', name: 'CopyCommandPill', slug: 'copy-command-pill' },
  { category: 'micro', name: 'OrbitalLoader', slug: 'orbital-loader' },
  // Backgrounds
  { category: 'backgrounds', name: 'Aurora', slug: 'aurora' },
  { category: 'backgrounds', name: 'DotGrid', slug: 'dot-grid' },
  { category: 'backgrounds', name: 'Iridescence', slug: 'iridescence' },
  { category: 'backgrounds', name: 'Silk', slug: 'silk' },
  { category: 'backgrounds', name: 'Particles', slug: 'particles' },
  { category: 'backgrounds', name: 'LightRays', slug: 'light-rays' },
];

export function getCategoryInfo(slug: string): CategoryInfo | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function formatUsage(meta: ComponentMeta, values: Record<string, string | number | boolean>): string {
  let out = meta.usageTemplate;
  for (const [key, val] of Object.entries(values)) {
    const token = `{{${key}}}`;
    const formatted =
      typeof val === 'string'
        ? JSON.stringify(val)
        : typeof val === 'boolean'
          ? String(val)
          : String(val);
    out = out.split(token).join(formatted);
    out = out.split(`{{raw:${key}}}`).join(String(val));
  }
  return out;
}

export function buildAiPrompt(meta: ComponentMeta, flavor: string, values: Record<string, string | number | boolean>): string {
  const deps = meta.dependencies.length > 0 ? meta.dependencies.join(', ') : 'none (React only)';
  const propsTable = meta.props
    .map((p) => `- \`${p.name}\` (\`${p.type}\`, default: \`${p.defaultValue}\`): ${p.description}`)
    .join('\n');
  const usage = formatUsage(meta, values);

  return `# Add ${meta.name} from Pixel-Kit

Implement the **${meta.name}** component using the \`${flavor}\` variant from the Pixel-Kit registry.

## Install
\`\`\`bash
npx shadcn@latest add @pixel-kit/${meta.name}-${flavor}
\`\`\`
Alternative (jsrepo):
\`\`\`bash
npx jsrepo add https://pixel-kit.pages.dev/r/${meta.name}-${flavor}.json
\`\`\`

## Purpose
${meta.description}

## Dependencies
${deps}

## Props
${propsTable}

## Implementation Notes
${meta.promptNotes}

## Target Usage
\`\`\`tsx
${usage}
\`\`\`
`;
}
