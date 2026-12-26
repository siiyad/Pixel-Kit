import { generateJsonWithGemini, hasGeminiKey } from '../../shared/gemini';
import type {
  DesignBlueprint,
  GeneratedSiteBundle,
  SiteSectionFile,
} from '../../shared/types';
import { generateProceduralSite } from './procedural-site';

const SECTION_PLAN: Array<{
  id: string;
  label: string;
  file: string;
  exportName: string;
  goal: string;
}> = [
  { id: 'navbar', label: 'Navbar', file: 'sections/Navbar.tsx', exportName: 'Navbar', goal: 'Sticky floating header with geometric SVG mark, 3 concise section links, and primary CTA button. Must export interface SectionProps { xray?: boolean; selectedId?: string | null; onSelectSection?: (id: string) => void; }.' },
  { id: 'hero', label: 'Hero', file: 'sections/Hero.tsx', exportName: 'Hero', goal: 'Full-bleed hero embedding the selected Pixel-Kit background component via RegistryPreview, crisp badge, headline, subcopy, and dual CTAs with smooth motion entrance.' },
  { id: 'logos', label: 'LogoStrip', file: 'sections/LogoStrip.tsx', exportName: 'LogoStrip', goal: 'Clean monochrome strip of 5 fictional partner names with tiny inline geometric SVG marks.' },
  { id: 'features', label: 'BentoFeatures', file: 'sections/BentoFeatures.tsx', exportName: 'BentoFeatures', goal: 'Responsive asymmetric bento grid (1 col mobile, 3 col desktop) with inline SVG mini diagrams and motion whileInView reveals.' },
  { id: 'showcase', label: 'InteractiveShowcase', file: 'sections/InteractiveShowcase.tsx', exportName: 'InteractiveShowcase', goal: 'Interactive 3-tab showcase with motion layoutId pill indicator, terminal/code snippet preview, and inline SVG workflow diagram.' },
  { id: 'pricing', label: 'Pricing', file: 'sections/Pricing.tsx', exportName: 'Pricing', goal: '3-tier responsive pricing cards with working Monthly/Annual billing toggle and crisp SVG checkmarks.' },
  { id: 'footer', label: 'Footer', file: 'sections/Footer.tsx', exportName: 'Footer', goal: 'Compact responsive footer with brand name, contact email placeholder, and template attribution.' },
];

export async function generateSiteSectionBySection(params: {
  blueprint: DesignBlueprint;
  critiqueFeedback?: string;
  offline?: boolean;
}): Promise<GeneratedSiteBundle> {
  const { blueprint, critiqueFeedback, offline } = params;

  if (offline) {
    return generateProceduralSite(blueprint);
  }

  if (!hasGeminiKey()) {
    throw new Error(
      'GEMINI_API_KEY is not configured in .env. Add your key or pass --offline to test site-bot with the local procedural builder.'
    );
  }

  const bgComp = blueprint.selectedComponents.find((c) => c.role === 'background');
  const sections: SiteSectionFile[] = [];

  // Sequential section-by-section generation (NEVER full page in one call)
  for (const spec of SECTION_PLAN) {
    console.log(`[generate-site] Generating ${spec.file} via Gemini...`);
    const systemInstruction = `You are a Principal Creative Frontend Engineer writing ONE modular React 19 + Next.js 16 + Tailwind CSS v4 + TypeScript strict section component for Pixel-Kit.
Return STRICT JSON:
{
  "summary": "1 concise sentence describing this section",
  "componentsUsed": ["${bgComp?.name || ''}"],
  "code": "Full 'use client' TSX source exporting named ${spec.exportName}"
}

Hard rules:
- Use 'use client'; at top.
- Zero external image URLs — use inline SVGs and RegistryPreview (for Pixel-Kit components).
- Ensure zero horizontal overflow at 390px mobile and 1440px desktop (use min-w-0, overflow-x-clip, max-w-full, responsive grids).
- Include X-Ray props: { xray = false, selectedId = null, onSelectSection = () => {} }: SectionProps, root id="pk-sec-${spec.id}", clicking calls onSelectSection('${spec.id}') when xray is true.
- Follow the provided palette hexes with strong WCAG AA contrast.`;

    const promptLines = [
      `Template: ${blueprint.title} (${blueprint.style})`,
      `Section: ${spec.exportName} (${spec.file})`,
      `Goal: ${spec.goal}`,
      `Palette: ${JSON.stringify(blueprint.palette)}`,
      `Selected Pixel-Kit Components: ${JSON.stringify(blueprint.selectedComponents)}`,
      `Brand Copy: ${JSON.stringify(blueprint.brandCopy)}`,
    ];
    if (critiqueFeedback) {
      promptLines.push(`FIX PREVIOUS LAYOUT/CONTRAST CRITIQUE:\n${critiqueFeedback}`);
    }

    const res = await generateJsonWithGemini<{
      summary: string;
      componentsUsed?: string[];
      code: string;
    }>(promptLines.join('\n\n'), systemInstruction, { temperature: critiqueFeedback ? 0.3 : 0.55 });

    sections.push({
      id: spec.id,
      label: spec.label,
      file: spec.file,
      summary: res.summary || spec.goal,
      componentsUsed: Array.isArray(res.componentsUsed) ? res.componentsUsed.filter(Boolean) : [],
      code: res.code,
    });
  }

  const templatePageCode = `'use client';

import { BentoFeatures } from './sections/BentoFeatures';
import { Footer } from './sections/Footer';
import { Hero } from './sections/Hero';
import { InteractiveShowcase } from './sections/InteractiveShowcase';
import { LogoStrip } from './sections/LogoStrip';
import { Navbar, type SectionProps } from './sections/Navbar';
import { Pricing } from './sections/Pricing';

export default function TemplatePage({
  xray = false,
  selectedId = null,
  onSelectSection = () => {},
}: SectionProps) {
  const props = { xray, selectedId, onSelectSection };
  return (
    <div
      className="min-h-screen w-full overflow-x-clip"
      style={{ backgroundColor: '${blueprint.palette.background}', color: '${blueprint.palette.textPrimary}' }}
    >
      <Navbar {...props} />
      <Hero {...props} />
      <LogoStrip {...props} />
      <BentoFeatures {...props} />
      <InteractiveShowcase {...props} />
      <Pricing {...props} />
      <Footer {...props} />
    </div>
  );
}
`;

  const promptMd = `# ${blueprint.title} (${blueprint.style})

Generated section-by-section by Pixel-Kit \`site-bot\`.

## Palette Tokens
${Object.entries(blueprint.palette)
  .map(([k, v]) => `- ${k}: \`${v}\``)
  .join('\n')}

## Embedded Pixel-Kit Components
${blueprint.selectedComponents.map((c) => `- \`npx shadcn@latest add @pixel-kit/${c.name}-TS-TW\` (${c.role})`).join('\n')}

## Sections
${sections.map((s) => `- \`${s.file}\` — ${s.summary}`).join('\n')}
`;

  return {
    slug: blueprint.slug,
    name: blueprint.title,
    tagline: blueprint.brandCopy.tagline,
    category: blueprint.style,
    description: `${blueprint.style} template composed sequentially from ${sections.length} modular sections and ${blueprint.selectedComponents.length} Pixel-Kit registry components.`,
    accent: blueprint.palette.accent,
    palette: blueprint.palette,
    fonts: blueprint.fonts,
    componentsUsed: blueprint.selectedComponents.map((c) => c.name),
    sections,
    templatePageCode,
    promptMd,
    generator: 'gemini',
    createdAt: new Date().toISOString(),
  };
}
