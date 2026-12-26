import fs from 'node:fs';
import path from 'node:path';
import { zipSync, strToU8 } from 'fflate';

const ROOT = process.cwd();
const REGISTRY_DIR = path.join(ROOT, 'src', 'registry');
const TEMPLATES_DIR = path.join(REGISTRY_DIR, 'templates');
const WEBSITES_DIR = path.join(ROOT, 'websites');
const GENERATED_DIR = path.join(ROOT, 'src', 'generated');
const PUBLIC_DIR = path.join(ROOT, 'public');
const R_DIR = path.join(PUBLIC_DIR, 'r');
const DOWNLOADS_DIR = path.join(PUBLIC_DIR, 'downloads');
const PUBLIC_WEBSITES_DIR = path.join(PUBLIC_DIR, 'websites');
const SITE_URL = 'https://pixel-kit.pages.dev';
const GIT_OWNER = 'siiyad';
const GIT_REPO = 'Pixel-Kit';
const GIT_BRANCH = 'main';

const CATEGORIES = ['text-animations', 'animations', 'components', 'micro', 'backgrounds'];
const FLAVORS = [
  { id: 'JS-CSS', file: 'JS-CSS.jsx', ext: 'jsx', needsCss: true },
  { id: 'JS-TW', file: 'JS-TW.jsx', ext: 'jsx', needsCss: false },
  { id: 'TS-CSS', file: 'TS-CSS.tsx', ext: 'tsx', needsCss: true },
  { id: 'TS-TW', file: 'TS-TW.tsx', ext: 'tsx', needsCss: false },
];

fs.mkdirSync(R_DIR, { recursive: true });
fs.mkdirSync(DOWNLOADS_DIR, { recursive: true });
fs.mkdirSync(GENERATED_DIR, { recursive: true });
fs.mkdirSync(PUBLIC_WEBSITES_DIR, { recursive: true });

// Remove stale registry json files before regenerating
for (const entry of fs.readdirSync(R_DIR)) {
  if (entry.endsWith('.json')) fs.rmSync(path.join(R_DIR, entry), { force: true });
}

const masterItems = [];
const allMetas = [];

for (const category of CATEGORIES) {
  const catDir = path.join(REGISTRY_DIR, category);
  if (!fs.existsSync(catDir)) continue;

  const compDirs = fs
    .readdirSync(catDir)
    .filter((d) => fs.statSync(path.join(catDir, d)).isDirectory())
    .sort();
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

// Discover dynamic bot-generated website templates in src/registry/templates/<slug>/
const dynamicTemplates = [];
if (fs.existsSync(TEMPLATES_DIR)) {
  const tplDirs = fs
    .readdirSync(TEMPLATES_DIR)
    .filter((d) => fs.statSync(path.join(TEMPLATES_DIR, d)).isDirectory())
    .sort();
  for (const slug of tplDirs) {
    const dir = path.join(TEMPLATES_DIR, slug);
    const metaPath = path.join(dir, 'meta.json');
    const pagePath = path.join(dir, 'TemplatePage.tsx');
    if (!fs.existsSync(metaPath) || !fs.existsSync(pagePath)) continue;
    const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    const xrayPath = path.join(dir, 'xray.json');
    const xray = fs.existsSync(xrayPath) ? JSON.parse(fs.readFileSync(xrayPath, 'utf8')) : null;
    const promptPath = path.join(dir, 'prompt.md');
    const promptMd = fs.existsSync(promptPath) ? fs.readFileSync(promptPath, 'utf8') : '';
    dynamicTemplates.push({
      slug: meta.slug || slug,
      meta,
      xray,
      promptMd,
    });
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

// 2. Write src/generated/registry-index.ts (dynamic component imports + order + marketplace summaries)
const componentImports = [];
const componentMapEntries = [];
const orderEntries = [];
const summaryEntries = [];

for (const meta of allMetas) {
  const safeAlias = `Comp_${meta.name.replace(/[^a-zA-Z0-9_]/g, '_')}`;
  componentImports.push(
    `import { ${meta.name} as ${safeAlias} } from '@/registry/${meta.category}/${meta.name}/TS-TW';`
  );
  componentMapEntries.push(`  ${JSON.stringify(meta.name)}: ${safeAlias},`);
  orderEntries.push(
    `  { category: ${JSON.stringify(meta.category)}, name: ${JSON.stringify(meta.name)}, slug: ${JSON.stringify(meta.slug)} },`
  );
  summaryEntries.push(
    JSON.stringify({
      name: meta.name,
      slug: meta.slug,
      category: meta.category,
      title: meta.title,
      description: meta.description,
      dependencies: meta.dependencies || [],
      stageHint: meta.stageHint || 'default',
      defaults: meta.defaults || {},
      featured: Boolean(meta.featured),
    })
  );
}

const registryIndexTs = `// AUTO-GENERATED by scripts/build-registry.mjs — do not edit manually.
import type { ComponentType } from 'react';
import type { CategorySlug } from '@/lib/catalog';
${componentImports.join('\n')}

export interface ComponentSummary {
  name: string;
  slug: string;
  category: CategorySlug;
  title: string;
  description: string;
  dependencies: string[];
  stageHint: 'default' | 'fill' | 'light-safe' | 'tall';
  defaults: Record<string, string | number | boolean>;
  featured: boolean;
}

export const GENERATED_REGISTRY_ORDER: { category: CategorySlug; name: string; slug: string }[] = [
${orderEntries.join('\n')}
];

export const GENERATED_COMPONENT_SUMMARIES: ComponentSummary[] = [
${summaryEntries.map((s) => `  ${s},`).join('\n')}
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const GENERATED_COMPONENTS: Record<string, ComponentType<any>> = {
${componentMapEntries.join('\n')}
};
`;
fs.writeFileSync(path.join(GENERATED_DIR, 'registry-index.ts'), registryIndexTs, 'utf8');

// 3. Write src/generated/templates-index.ts (dynamic template specs + components)
const tplImports = [];
const tplMapEntries = [];
const tplSpecEntries = [];

for (const { slug, meta, xray, promptMd } of dynamicTemplates) {
  const safeIdent = `Tpl_${slug.replace(/[^a-zA-Z0-9]/g, '_')}`;
  tplImports.push(`import ${safeIdent} from '@/registry/templates/${slug}/TemplatePage';`);
  tplMapEntries.push(`  ${JSON.stringify(slug)}: ${safeIdent},`);

  const sections = (xray?.sections || meta.sections || []).map((s) => ({
    id: s.id,
    label: s.label,
    summary: s.summary,
    file: s.file || undefined,
    code: s.code || undefined,
  }));

  const specObj = {
    slug,
    name: meta.name,
    tagline: meta.tagline || meta.description,
    category: meta.category || 'Generated',
    description: meta.description,
    accent: meta.accent || '#8b5cf6',
    componentsUsed: meta.componentsUsed || [],
    promptMd: promptMd || undefined,
    isGenerated: true,
    sections,
  };
  tplSpecEntries.push(`  ${JSON.stringify(specObj, null, 2)},`);
}

const templatesIndexTs = `// AUTO-GENERATED by scripts/build-registry.mjs — do not edit manually.
import type { ComponentType } from 'react';
import type { TemplateSpec } from '@/lib/catalog';
${tplImports.join('\n')}

export interface TemplatePreviewComponentProps {
  xray: boolean;
  selectedId: string | null;
  onSelectSection: (id: string) => void;
}

export const GENERATED_TEMPLATES: TemplateSpec[] = [
${tplSpecEntries.join('\n')}
];

export const GENERATED_TEMPLATE_PAGES: Record<string, ComponentType<TemplatePreviewComponentProps>> = {
${tplMapEntries.join('\n')}
};
`;
fs.writeFileSync(path.join(GENERATED_DIR, 'templates-index.ts'), templatesIndexTs, 'utf8');

// 3b. Discover standalone Git-separated websites in websites/<slug>/
function walkFiles(baseDir, currentDir = baseDir, acc = []) {
  for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.next' || entry.name === 'out') continue;
    const full = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(baseDir, full, acc);
    } else {
      const rel = path.relative(baseDir, full).replace(/\\/g, '/');
      acc.push({ rel, full });
    }
  }
  return acc.sort((a, b) => a.rel.localeCompare(b.rel));
}

// Clean stale public/websites entries before regenerating
for (const entry of fs.readdirSync(PUBLIC_WEBSITES_DIR)) {
  fs.rmSync(path.join(PUBLIC_WEBSITES_DIR, entry), { recursive: true, force: true });
}

const generatedWebsites = [];
if (fs.existsSync(WEBSITES_DIR)) {
  const siteDirs = fs
    .readdirSync(WEBSITES_DIR)
    .filter((d) => fs.statSync(path.join(WEBSITES_DIR, d)).isDirectory() && fs.existsSync(path.join(WEBSITES_DIR, d, 'website.json')))
    .sort();

  for (const dirName of siteDirs) {
    const dir = path.join(WEBSITES_DIR, dirName);
    const meta = JSON.parse(fs.readFileSync(path.join(dir, 'website.json'), 'utf8'));
    const slug = meta.slug || dirName;
    const gitPath = `websites/${slug}`;
    const gitUrl = `https://github.com/${GIT_OWNER}/${GIT_REPO}.git`;
    const gitBranchUrl = `https://github.com/${GIT_OWNER}/${GIT_REPO}/tree/${GIT_BRANCH}/${gitPath}`;
    const gitRepo = typeof meta.gitRepo === 'string' && meta.gitRepo.trim() ? meta.gitRepo.trim() : '';

    const files = walkFiles(dir);
    const zipEntries = {};
    const fileContents = {};
    const fileTree = [];

    for (const f of files) {
      const content = fs.readFileSync(f.full, 'utf8');
      zipEntries[f.rel] = strToU8(content);
      fileContents[f.rel] = content;
      fileTree.push({ path: f.rel, size: Buffer.byteLength(content, 'utf8') });
    }

    const zipBytes = zipSync(zipEntries);
    fs.writeFileSync(path.join(DOWNLOADS_DIR, `${slug}.zip`), zipBytes);

    const cloneCommands = {
      degit: `npx degit ${GIT_OWNER}/${GIT_REPO}/${gitPath} ${slug}`,
      gitSparseBash: `git clone --filter=blob:none --no-checkout ${gitUrl} ${slug} && cd ${slug} && git sparse-checkout set --no-cone /${gitPath} && git checkout`,
      gitSparsePowerShell: `git clone --filter=blob:none --no-checkout ${gitUrl} ${slug}; Set-Location ${slug}; git sparse-checkout set --no-cone /${gitPath}; git checkout`,
      gitStandalone: gitRepo ? `git clone ${gitRepo} ${slug}` : undefined,
      curlZip: `curl -L ${SITE_URL}/downloads/${slug}.zip -o ${slug}.zip && unzip ${slug}.zip -d ${slug}`,
      gitUrl,
      gitBranchUrl,
    };

    const siteOutDir = path.join(PUBLIC_WEBSITES_DIR, slug);
    fs.mkdirSync(siteOutDir, { recursive: true });

    const manifest = {
      slug,
      name: meta.name,
      tagline: meta.tagline,
      category: meta.category,
      description: meta.description,
      accent: meta.accent || '#8b5cf6',
      theme: meta.theme || 'dark',
      license: meta.license || 'MIT',
      stack: meta.stack || [],
      features: meta.features || [],
      componentsUsed: meta.componentsUsed || [],
      gitPath,
      gitRepo,
      fileCount: files.length,
      zipSizeBytes: zipBytes.byteLength,
      downloadUrl: `${SITE_URL}/downloads/${slug}.zip`,
      cloneCommands,
      sections: meta.sections || [],
      files: fileTree,
    };

    fs.writeFileSync(path.join(siteOutDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
    fs.writeFileSync(path.join(siteOutDir, 'files.json'), JSON.stringify(fileContents), 'utf8');

    generatedWebsites.push({
      slug,
      name: meta.name,
      tagline: meta.tagline,
      category: meta.category,
      description: meta.description,
      accent: meta.accent || '#8b5cf6',
      theme: meta.theme || 'dark',
      license: meta.license || 'MIT',
      stack: meta.stack || [],
      features: meta.features || [],
      componentsUsed: meta.componentsUsed || [],
      gitPath,
      gitRepo,
      fileCount: files.length,
      zipSizeBytes: zipBytes.byteLength,
      cloneCommands,
      sections: meta.sections || [],
    });
  }
}

fs.writeFileSync(
  path.join(PUBLIC_WEBSITES_DIR, 'index.json'),
  JSON.stringify({ name: 'pixel-kit-websites', homepage: `${SITE_URL}/templates`, items: generatedWebsites }, null, 2) + '\n',
  'utf8'
);

const websitesIndexTs = `// AUTO-GENERATED by scripts/build-registry.mjs — do not edit manually.
import type { TemplateSpec } from '@/lib/catalog';

export const GENERATED_WEBSITES: TemplateSpec[] = ${JSON.stringify(generatedWebsites, null, 2)};
`;
fs.writeFileSync(path.join(GENERATED_DIR, 'websites-index.ts'), websitesIndexTs, 'utf8');

// 4. Write llms.txt
const llmsLines = [
  '# Pixel-Kit',
  '',
  '> 100% open-source (MIT) animated React components, interactive browser studios, standalone website marketplace with Git download commands, and an AI-ready 4-variant shadcn-compatible registry.',
  '',
  `Homepage: ${SITE_URL}`,
  `Components Marketplace: ${SITE_URL}/components`,
  `Websites Marketplace: ${SITE_URL}/templates`,
  `Master Registry JSON: ${SITE_URL}/r/registry.json`,
  `Websites Manifest JSON: ${SITE_URL}/websites/index.json`,
  `Search Index JSON: ${SITE_URL}/search-index.json`,
  `GitHub Repository: https://github.com/${GIT_OWNER}/${GIT_REPO}`,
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
  '## Tools & Standalone Websites (Git Downloadable)',
  `- Background Studio: ${SITE_URL}/tools/background-studio`,
  `- Center Stage (3D Screenshot Mockups): ${SITE_URL}/tools/center-stage`,
  `- Visual Landing Builder: ${SITE_URL}/builder`,
  ...generatedWebsites.map(
    (w) => `- ${w.name} (${w.category}): ${SITE_URL}/templates/${w.slug} | degit: \`${w.cloneCommands.degit}\` | ZIP: ${SITE_URL}/downloads/${w.slug}.zip`
  ),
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

// 5. Write search-index.json
const searchIndex = [
  { title: 'Components Marketplace', href: '/components', group: 'Marketplace', description: `Browse all ${allMetas.length} open-source animated React components with live previews.`, keywords: ['browse', 'all', 'components', 'marketplace', 'react bits'] },
  { title: 'Websites Marketplace', href: '/templates', group: 'Marketplace', description: `Preview and download ${generatedWebsites.length} complete standalone websites via Git or ZIP.`, keywords: ['websites', 'templates', 'git', 'clone', 'starter'] },
  { title: 'Introduction', href: '/docs', group: 'Get Started', description: 'Pixel-Kit overview, philosophy, and component categories.', keywords: ['docs', 'start', 'overview'] },
  { title: 'Installation', href: '/docs/get-started/installation', group: 'Get Started', description: 'Install via shadcn CLI, jsrepo, or manual copy.', keywords: ['cli', 'npm', 'pnpm', 'install'] },
  { title: 'MCP & AI Agents', href: '/docs/mcp', group: 'Get Started', description: 'Configure components.json and MCP server for coding agents.', keywords: ['mcp', 'agent', 'cursor', 'claude', 'llms'] },
  { title: 'Background Studio', href: '/tools/background-studio', group: 'Tools', description: 'Tune animated shader backgrounds live and export TSX or PNG.', keywords: ['shader', 'studio', 'aurora', 'silk', 'png'] },
  { title: 'Center Stage', href: '/tools/center-stage', group: 'Tools', description: 'Stage screenshots in 3D browser, laptop, or phone frames.', keywords: ['mockup', 'screenshot', '3d', 'png'] },
  { title: 'Landing Builder', href: '/builder', group: 'Builder', description: 'Drag and reorder blocks to export full-page TSX or AI prompts.', keywords: ['builder', 'blocks', 'landing', 'compose'] },
  ...generatedWebsites.map((w) => ({
    title: w.name,
    href: `/templates/${w.slug}`,
    group: 'Websites',
    description: w.tagline,
    keywords: ['website', 'template', 'git', w.slug, w.category.toLowerCase(), ...(w.stack || []).map((s) => s.toLowerCase())],
  })),
  ...allMetas.map((meta) => ({
    title: meta.name,
    href: `/docs/${meta.category}/${meta.slug}`,
    group: meta.category.replace('-', ' '),
    description: meta.description,
    keywords: [meta.title.toLowerCase(), meta.slug, ...(meta.dependencies || [])],
  })),
];
fs.writeFileSync(path.join(PUBLIC_DIR, 'search-index.json'), JSON.stringify(searchIndex, null, 2) + '\n');

console.log(
  `[pixel-kit] Built ${allMetas.length} components (${masterItems.length} registry variants), ${generatedWebsites.length} standalone websites (ZIP + manifest + files.json), ${dynamicTemplates.length} legacy generated templates, llms.txt, and search-index.json.`
);
