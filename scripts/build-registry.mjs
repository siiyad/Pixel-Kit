import fs from 'node:fs';
import path from 'node:path';
import { zipSync, strToU8 } from 'fflate';

const ROOT = process.cwd();
const REGISTRY_DIR = path.join(ROOT, 'src', 'registry');
const PUBLIC_DIR = path.join(ROOT, 'public');
const R_DIR = path.join(PUBLIC_DIR, 'r');
const DOWNLOADS_DIR = path.join(PUBLIC_DIR, 'downloads');
const SITE_URL = 'https://pixel-kit.pages.dev';

const CATEGORIES = ['text-animations', 'animations', 'components', 'micro', 'backgrounds'];
const FLAVORS = [
  { id: 'JS-CSS', file: 'JS-CSS.jsx', ext: 'jsx', needsCss: true },
  { id: 'JS-TW', file: 'JS-TW.jsx', ext: 'jsx', needsCss: false },
  { id: 'TS-CSS', file: 'TS-CSS.tsx', ext: 'tsx', needsCss: true },
  { id: 'TS-TW', file: 'TS-TW.tsx', ext: 'tsx', needsCss: false },
];

fs.mkdirSync(R_DIR, { recursive: true });
fs.mkdirSync(DOWNLOADS_DIR, { recursive: true });

// Remove stale registry json files before regenerating
for (const entry of fs.readdirSync(R_DIR)) {
  if (entry.endsWith('.json')) fs.rmSync(path.join(R_DIR, entry), { force: true });
}

const masterItems = [];
const allMetas = [];

for (const category of CATEGORIES) {
  const catDir = path.join(REGISTRY_DIR, category);
  if (!fs.existsSync(catDir)) continue;

  const compDirs = fs.readdirSync(catDir).filter((d) => fs.statSync(path.join(catDir, d)).isDirectory()).sort();
  for (const name of compDirs) {
    const dir = path.join(catDir, name);
    const metaPath = path.join(dir, 'meta.json');
    if (!fs.existsSync(metaPath)) continue;

    const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    allMetas.push(meta);

    const cssPath = path.join(dir, `${name}.css`);
    const cssContent = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, 'utf8') : '';

    for (const flavor of FLAVORS) {
      const srcPath = path.join(dir, flavor.file);
      if (!fs.existsSync(srcPath)) {
        throw new Error(`Missing variant file: ${srcPath}`);
      }
      const content = fs.readFileSync(srcPath, 'utf8');
      const itemName = `${meta.name}-${flavor.id}`;

      const files = [
        {
          path: `components/pixel-kit/${meta.name}.${flavor.ext}`,
          content,
          type: 'registry:component',
          target: `components/pixel-kit/${meta.name}.${flavor.ext}`,
        },
      ];

      if (flavor.needsCss && cssContent) {
        files.push({
          path: `components/pixel-kit/${meta.name}.css`,
          content: cssContent,
          type: 'registry:component',
          target: `components/pixel-kit/${meta.name}.css`,
        });
      }

      const registryItem = {
        $schema: 'https://ui.shadcn.com/schema/registry-item.json',
        name: itemName,
        type: 'registry:component',
        title: `${meta.title} (${flavor.id})`,
        description: meta.description,
        dependencies: meta.dependencies || [],
        registryDependencies: [],
        files,
        meta: {
          category: meta.category,
          slug: meta.slug,
          flavor: flavor.id,
          docsUrl: `${SITE_URL}/docs/${meta.category}/${meta.slug}`,
        },
      };

      fs.writeFileSync(path.join(R_DIR, `${itemName}.json`), JSON.stringify(registryItem, null, 2) + '\n');

      masterItems.push({
        name: itemName,
        type: 'registry:component',
        title: registryItem.title,
        description: meta.description,
        dependencies: meta.dependencies || [],
        files: files.map((f) => ({ path: f.path, type: f.type })),
      });
    }
  }
}

// 1. Write master registry.json
const masterRegistry = {
  $schema: 'https://ui.shadcn.com/schema/registry.json',
  name: 'pixel-kit',
  homepage: SITE_URL,
  items: masterItems,
};
fs.writeFileSync(path.join(R_DIR, 'registry.json'), JSON.stringify(masterRegistry, null, 2) + '\n');

// 2. Write llms.txt
const llmsLines = [
  '# Pixel-Kit',
  '',
  '> Animated React components, interactive browser studios, website templates, and an AI-ready 4-variant shadcn-compatible registry.',
  '',
  `Homepage: ${SITE_URL}`,
  `Master Registry JSON: ${SITE_URL}/r/registry.json`,
  `Search Index JSON: ${SITE_URL}/search-index.json`,
  '',
  '## Registry Configuration (components.json)',
  '```json',
  '{',
  '  "$schema": "https://ui.shadcn.com/schema.json",',
  '  "registries": {',
  `    "@pixel-kit": "${SITE_URL}/r/{name}.json"`,
  '  }',
  '}',
  '```',
  '',
  '## Flavors Available Per Component',
  '- `TS-TW` — TypeScript + Tailwind CSS v4',
  '- `TS-CSS` — TypeScript + standalone CSS stylesheet',
  '- `JS-TW` — JavaScript + Tailwind CSS v4',
  '- `JS-CSS` — JavaScript + standalone CSS stylesheet',
  '',
  '## Tools & Templates',
  `- Background Studio: ${SITE_URL}/tools/background-studio`,
  `- Center Stage (3D Screenshot Mockups): ${SITE_URL}/tools/center-stage`,
  `- Visual Landing Builder: ${SITE_URL}/builder`,
  `- Obsidian AI SaaS Template: ${SITE_URL}/templates/obsidian-ai (${SITE_URL}/downloads/obsidian-ai.zip)`,
  `- Kinetix Creative Studio Template: ${SITE_URL}/templates/kinetix-studio (${SITE_URL}/downloads/kinetix-studio.zip)`,
  `- MCP & Agent Setup Guide: ${SITE_URL}/docs/mcp`,
  '',
  '## Components',
  '',
];

for (const meta of allMetas) {
  const deps = meta.dependencies?.length ? meta.dependencies.join(', ') : 'none';
  const propsSummary = meta.props.map((p) => `${p.name}: ${p.type}`).join(', ');
  llmsLines.push(`### ${meta.name} (${meta.category})`);
  llmsLines.push(`${meta.description}`);
  llmsLines.push(`- Docs: ${SITE_URL}/docs/${meta.category}/${meta.slug}`);
  llmsLines.push(`- Install (shadcn): npx shadcn@latest add @pixel-kit/${meta.name}-TS-TW`);
  llmsLines.push(`- Install (jsrepo): npx jsrepo add ${SITE_URL}/r/${meta.name}-TS-TW.json`);
  llmsLines.push(`- JSON Variants: ${SITE_URL}/r/${meta.name}-TS-TW.json | -TS-CSS.json | -JS-TW.json | -JS-CSS.json`);
  llmsLines.push(`- Dependencies: ${deps}`);
  llmsLines.push(`- Props: ${propsSummary}`);
  llmsLines.push('');
}

fs.writeFileSync(path.join(PUBLIC_DIR, 'llms.txt'), llmsLines.join('\n'), 'utf8');

// 3. Write search-index.json
const searchIndex = [
  { title: 'Introduction', href: '/docs', group: 'Get Started', description: 'Pixel-Kit overview, philosophy, and component categories.', keywords: ['docs', 'start', 'overview'] },
  { title: 'Installation', href: '/docs/get-started/installation', group: 'Get Started', description: 'Install via shadcn CLI, jsrepo, or manual copy.', keywords: ['cli', 'npm', 'pnpm', 'install'] },
  { title: 'MCP & AI Agents', href: '/docs/mcp', group: 'Get Started', description: 'Configure components.json and MCP server for coding agents.', keywords: ['mcp', 'agent', 'cursor', 'claude', 'llms'] },
  { title: 'Background Studio', href: '/tools/background-studio', group: 'Tools', description: 'Tune animated shader backgrounds live and export TSX or PNG.', keywords: ['shader', 'studio', 'aurora', 'silk', 'png'] },
  { title: 'Center Stage', href: '/tools/center-stage', group: 'Tools', description: 'Stage screenshots in 3D browser, laptop, or phone frames.', keywords: ['mockup', 'screenshot', '3d', 'png'] },
  { title: 'Landing Builder', href: '/builder', group: 'Builder', description: 'Drag and reorder blocks to export full-page TSX or AI prompts.', keywords: ['builder', 'blocks', 'landing', 'compose'] },
  { title: 'Obsidian AI SaaS', href: '/templates/obsidian-ai', group: 'Templates', description: 'Dark-glass AI SaaS starter site with X-Ray copy and ZIP export.', keywords: ['template', 'saas', 'obsidian'] },
  { title: 'Kinetix Creative Studio', href: '/templates/kinetix-studio', group: 'Templates', description: 'Motion-forward agency template with Silk hero and case studies.', keywords: ['template', 'agency', 'kinetix', 'studio'] },
  ...allMetas.map((meta) => ({
    title: meta.name,
    href: `/docs/${meta.category}/${meta.slug}`,
    group: meta.category.replace('-', ' '),
    description: meta.description,
    keywords: [meta.title.toLowerCase(), meta.slug, ...(meta.dependencies || [])],
  })),
];
fs.writeFileSync(path.join(PUBLIC_DIR, 'search-index.json'), JSON.stringify(searchIndex, null, 2) + '\n');

// 4. Build starter ZIP bundles with fflate
function buildTemplateZip(slug, title, accent, componentsUsed, heroHeading, subcopy) {
  const pkg = JSON.stringify(
    {
      name: `pixel-kit-${slug}`,
      version: '1.0.0',
      private: true,
      scripts: { dev: 'next dev', build: 'next build', start: 'next start' },
      dependencies: { next: '^15.2.0', react: '^19.0.0', 'react-dom': '^19.0.0', motion: '^12.0.0', 'lucide-react': '^0.480.0' },
      devDependencies: { tailwindcss: '^4.0.0', '@tailwindcss/postcss': '^4.0.0', typescript: '^5.8.0' },
    },
    null,
    2
  );

  const readme = `# ${title} (Pixel-Kit Starter)

Generated by Pixel-Kit (${SITE_URL}).

## Quick Start
\`\`\`bash
npm install
npm run dev
\`\`\`

## Registry Components Referenced
${componentsUsed.map((c) => `- npx shadcn@latest add @pixel-kit/${c}-TS-TW`).join('\n')}
`;

  const componentsJson = JSON.stringify(
    {
      $schema: 'https://ui.shadcn.com/schema.json',
      registries: { '@pixel-kit': `${SITE_URL}/r/{name}.json` },
    },
    null,
    2
  );

  const pageTsx = `export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#060010] text-white">
      <section className="mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center px-6 text-center">
        <span className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-xs text-[#c4b5fd]">
          ${title}
        </span>
        <h1 className="mt-6 text-5xl font-bold tracking-tight sm:text-6xl">${heroHeading}</h1>
        <p className="mt-4 max-w-xl text-base text-[#a19cb8]">${subcopy}</p>
        <a
          href="${SITE_URL}/templates/${slug}"
          style={{ backgroundColor: '${accent}' }}
          className="mt-8 rounded-full px-6 py-3 text-sm font-semibold text-white"
        >
          View Live Reference
        </a>
      </section>
    </main>
  );
}
`;

  const archive = zipSync({
    'package.json': strToU8(pkg),
    'README.md': strToU8(readme),
    'components.json': strToU8(componentsJson),
    'next.config.ts': strToU8("export default { output: 'export', images: { unoptimized: true } };\n"),
    'postcss.config.mjs': strToU8("export default { plugins: { '@tailwindcss/postcss': {} } };\n"),
    'app/globals.css': strToU8('@import "tailwindcss";\nbody { background: #060010; color: #fff; }\n'),
    'app/layout.tsx': strToU8(`import './globals.css';\nexport default function RootLayout({ children }: { children: React.ReactNode }) { return <html lang="en"><body>{children}</body></html>; }\n`),
    'app/page.tsx': strToU8(pageTsx),
  });

  fs.writeFileSync(path.join(DOWNLOADS_DIR, `${slug}.zip`), archive);
}

buildTemplateZip(
  'obsidian-ai',
  'Obsidian AI SaaS',
  '#8b5cf6',
  ['Aurora', 'SplitText', 'MagicBento'],
  'Orchestrate intelligent workflows at edge speed.',
  'Starter bundle exported from Pixel-Kit with dark-glass tokens and shadcn registry wiring.'
);

buildTemplateZip(
  'kinetix-studio',
  'Kinetix Creative Studio',
  '#7b4dff',
  ['Silk', 'CopyCommandPill'],
  'Crafting digital products that move with intent.',
  'Editorial creative studio starter powered by Pixel-Kit static-first components.'
);

console.log(
  `[pixel-kit] Built ${allMetas.length} components (${masterItems.length} registry variants), llms.txt, search-index.json, and 2 template ZIPs.`
);
