import { generateJsonWithGemini, hasGeminiKey } from '../../shared/gemini';
import {
  toKebabCase,
  toPascalCase,
  type CategorySlug,
  type ComponentMeta,
  type GeneratedComponentBundle,
} from '../../shared/types';
import { generateProceduralComponent } from './procedural-craft';

export interface GenerateComponentInput {
  name: string;
  category: CategorySlug;
  concept: string;
  mode: 'mit' | 'create' | 'discover';
  repo?: string;
  sourcePath?: string;
  license?: string;
  referenceSource?: string;
  critiqueFeedback?: string;
  offline?: boolean;
}

function categoryRules(category: CategorySlug): string {
  if (category === 'backgrounds') {
    return `CATEGORY RULE (Backgrounds):
- MUST use real \`ogl\` (Renderer, Program, Mesh, Triangle, Color) WebGL2/GLSL shaders (or custom high-craft Canvas2D math if explicitly requested).
- MUST include interactive smoothed mouse uniform (uMouse), uTime, uResolution, DPR scaling capped at Math.min(window.devicePixelRatio || 1, 2), ResizeObserver, prefers-reduced-motion handling.
- MUST cleanly dispose GPU resources on unmount: cancelAnimationFrame, ro.disconnect(), remove listeners, program.remove(), geometry.remove(), gl.getExtension('WEBGL_lose_context')?.loseContext().
- Set stageHint: "fill" and dependencies: ["ogl"].`;
  }
  if (category === 'text-animations') {
    return `CATEGORY RULE (Text Animations):
- MUST use \`gsap\` + \`@gsap/react\` (\`useGSAP\` with scoped ref & revertOnUpdate: true) OR per-character \`motion/react\` spring physics.
- Honor prefers-reduced-motion and preserve accessible text via aria-label.
- Set stageHint: "default".`;
  }
  return `CATEGORY RULE (${category}):
- MUST use real \`motion/react\` physics (useMotionValue, useSpring, layoutId, 3D tilt or radial spotlight math).
- Animate ONLY transform and opacity (no transition: all, no layout-thrashing animations).
- Honor prefers-reduced-motion and include :focus-visible styling for interactive controls.
- Set stageHint: "default" and dependencies: ["motion"].`;
}

function assertValidBundle(bundle: GeneratedComponentBundle, expectedCategory: CategorySlug): void {
  const requiredStrings: Array<[string, string]> = [
    ['tsTw', bundle.tsTw],
    ['jsTw', bundle.jsTw],
    ['tsCss', bundle.tsCss],
    ['jsCss', bundle.jsCss],
    ['css', bundle.css],
    ['demo', bundle.demo],
    ['promptMd', bundle.promptMd],
  ];
  for (const [key, val] of requiredStrings) {
    if (!val || val.trim().length < 20) {
      throw new Error(`Generated component bundle is missing or truncated field "${key}".`);
    }
  }
  if (!bundle.meta?.name || !bundle.meta?.slug || !Array.isArray(bundle.meta?.props)) {
    throw new Error('Generated component meta.json is missing required schema fields.');
  }
  if (expectedCategory === 'backgrounds' && !/from\s+['"]ogl['"]|getContext\(['"]2d['"]\)/.test(bundle.tsTw)) {
    throw new Error('Background component must use ogl WebGL2 shaders or custom Canvas2D math.');
  }
  if (expectedCategory === 'text-animations' && !/useGSAP|from\s+['"]motion\/react['"]/.test(bundle.tsTw)) {
    throw new Error('Text animation component must use @gsap/react (useGSAP) or motion/react.');
  }
}

export async function generateComponent(input: GenerateComponentInput): Promise<GeneratedComponentBundle> {
  const name = toPascalCase(input.name);
  const slug = toKebabCase(name);

  if (input.offline) {
    return generateProceduralComponent({ ...input, name });
  }

  if (!hasGeminiKey()) {
    throw new Error(
      'GEMINI_API_KEY is not configured in .env. Add your key or pass --offline to test the pipeline using the local procedural generator.'
    );
  }

  const systemInstruction = `You are a Staff Creative Frontend & GLSL Shader Engineer building original components for Pixel-Kit (React 19, Next.js 16 static export, Tailwind CSS v4, TypeScript strict).
${categoryRules(input.category)}

Return STRICT JSON matching:
{
  "meta": {
    "name": "${name}",
    "slug": "${slug}",
    "category": "${input.category}",
    "title": "Human Title",
    "description": "One crisp sentence",
    "dependencies": ["ogl"],
    "stageHint": "fill" | "default",
    "defaults": { ... },
    "controls": [{ "key": "...", "label": "...", "type": "range"|"color"|"boolean"|"select"|"text", "min": 0, "max": 2, "step": 0.1 }],
    "props": [{ "name": "...", "type": "string", "defaultValue": "\\"value\\"", "description": "..." }],
    "usageTemplate": "import { ${name} } from '@/components/pixel-kit/${name}'; ...",
    "promptNotes": "Concise architecture & animation details"
  },
  "tsTw": "Full 'use client' TypeScript + Tailwind component exporting named ${name} and default ${name}",
  "jsTw": "Full 'use client' JavaScript + Tailwind component exporting named ${name} and default ${name}",
  "tsCss": "Full 'use client' TypeScript component importing './${name}.css'",
  "jsCss": "Full 'use client' JavaScript component importing './${name}.css'",
  "css": "Standalone scoped CSS stylesheet for TS-CSS and JS-CSS variants",
  "demo": "Default demo wrapper component importing ./TS-TW",
  "promptMd": "Structured AI Prompt markdown file for Cursor/Claude/Antigravity"
}

Hard rules:
- Export BOTH named (\`export function ${name}\`) and default (\`export default ${name}\`).
- Zero TypeScript \`any\`, zero external broken image URLs, zero copyrighted code copied verbatim.
- Ensure rich depth, crisp contrast on obsidian #060010, and smooth visible motion between t=100ms, t=900ms, and pointer hover.`;

  const promptParts = [
    `Component Name: ${name}`,
    `Category: ${input.category}`,
    `Concept / Brief: ${input.concept}`,
  ];
  if (input.repo) {
    promptParts.push(
      `Permissively licensed inspiration (${input.license || 'MIT'}) from ${input.repo}${input.sourcePath ? ` (${input.sourcePath})` : ''}. Re-implement cleanly in Pixel-Kit architecture.`
    );
  }
  if (input.referenceSource) {
    promptParts.push(`Permissive reference excerpt (max 3000 chars):\n${input.referenceSource.slice(0, 3000)}`);
  }
  if (input.critiqueFeedback) {
    promptParts.push(
      `REVISION REQUIRED — Previous Playwright/Vision critique scored < 8/10. Fix every issue below:\n${input.critiqueFeedback}`
    );
  }

  const raw = await generateJsonWithGemini<GeneratedComponentBundle>(
    promptParts.join('\n\n'),
    systemInstruction,
    { temperature: input.critiqueFeedback ? 0.35 : 0.65 }
  );

  const meta: ComponentMeta = {
    ...raw.meta,
    name,
    slug,
    category: input.category,
    source: {
      mode: input.mode,
      repo: input.repo,
      path: input.sourcePath,
      license: input.license,
      generator: 'gemini',
      createdAt: new Date().toISOString(),
    },
  };

  const bundle: GeneratedComponentBundle = {
    ...raw,
    meta,
  };
  assertValidBundle(bundle, input.category);
  return bundle;
}
